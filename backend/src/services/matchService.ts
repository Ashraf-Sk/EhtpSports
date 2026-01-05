import { MatchModel } from '../models/Match';
import { MatchPlayerModel } from '../models/MatchPlayer';
import { FieldModel } from '../models/Field';
import { NotificationModel } from '../models/Notification';
import { CreateMatchInput, UpdateMatchInput } from '../types';

export class MatchService {
  static async createMatch(userId: string, matchData: CreateMatchInput) {
    // Check field availability
    const isAvailable = await FieldModel.checkAvailability(
      matchData.field_id,
      matchData.date,
      matchData.start_time,
      matchData.end_time
    );

    if (!isAvailable) {
      throw new Error('Field is not available at this time');
    }

    // Create match
    const match = await MatchModel.create({
      ...matchData,
      organizer_id: userId,
    });

    // Auto-join organizer
    await MatchPlayerModel.addPlayer(match.id, userId, false);

    return match;
  }

  static async updateMatch(matchId: string, userId: string, updates: UpdateMatchInput) {
    const match = await MatchModel.findById(matchId);

    if (!match) {
      throw new Error('Match not found');
    }

    if (match.organizer_id !== userId) {
      throw new Error('Only organizer can update this match');
    }

    // If date/time/field changed, check availability
    if (updates.date || updates.start_time || updates.end_time || updates.field_id) {
      const checkDate = updates.date || match.date;
      const checkStartTime = updates.start_time || match.start_time;
      const checkEndTime = updates.end_time || match.end_time;
      const checkFieldId = updates.field_id || match.field_id;

      const isAvailable = await FieldModel.checkAvailability(
        checkFieldId,
        checkDate,
        checkStartTime,
        checkEndTime,
        matchId
      );

      if (!isAvailable) {
        throw new Error('Field is not available at this time');
      }
    }

    return await MatchModel.update(matchId, updates);
  }

  static async cancelMatch(matchId: string, userId: string, reason?: string) {
    const match = await MatchModel.findById(matchId);

    if (!match) {
      throw new Error('Match not found');
    }

    if (match.organizer_id !== userId) {
      throw new Error('Only organizer can cancel this match');
    }

    const cancelledMatch = await MatchModel.cancel(matchId, reason);

    // Notify all players
    const players = await MatchPlayerModel.findByMatchId(matchId);
    const notifications = players.map(player => ({
      user_id: player.user_id,
      match_id: matchId,
      type: 'match_cancelled',
      message: `Match on ${match.date} at ${match.start_time} has been cancelled${reason ? `: ${reason}` : ''}`,
    }));

    await NotificationModel.createMultiple(notifications);

    return cancelledMatch;
  }

  static async joinMatch(matchId: string, userId: string) {
    const match = await MatchModel.findById(matchId);

    if (!match) {
      throw new Error('Match not found');
    }

    if (match.is_cancelled) {
      throw new Error('Cannot join cancelled match');
    }

    if (match.organizer_id === userId) {
      throw new Error('Organizer is already in the match');
    }

    // Check if already joined
    const isAlreadyJoined = await MatchPlayerModel.isPlayerInMatch(matchId, userId);
    if (isAlreadyJoined) {
      throw new Error('Already joined this match');
    }

    const currentPlayers = await MatchPlayerModel.countByMatchId(matchId, false);

    // Join or add to waiting list
    const isWaitingList = currentPlayers >= match.required_players;
    await MatchPlayerModel.addPlayer(matchId, userId, isWaitingList);

    // Notify organizer
    await NotificationModel.create({
      user_id: match.organizer_id,
      match_id: matchId,
      type: isWaitingList ? 'player_waiting_list' : 'player_joined',
      message: isWaitingList
        ? 'A new player joined the waiting list'
        : 'A new player joined your match',
    });

    return { isWaitingList };
  }

  static async leaveMatch(matchId: string, userId: string) {
    const match = await MatchModel.findById(matchId);

    if (!match) {
      throw new Error('Match not found');
    }

    if (match.organizer_id === userId) {
      throw new Error('Organizer cannot leave the match');
    }

    const removed = await MatchPlayerModel.removePlayer(matchId, userId);

    if (!removed) {
      throw new Error('Not a member of this match');
    }

    // Promote from waiting list if needed
    const currentPlayers = await MatchPlayerModel.countByMatchId(matchId, false);
    if (currentPlayers < match.required_players) {
      const promoted = await MatchPlayerModel.promoteFromWaitingList(matchId);
      if (promoted) {
        // Notify promoted player
        await NotificationModel.create({
          user_id: promoted.user_id,
          match_id: matchId,
          type: 'promoted_from_waiting_list',
          message: `You've been promoted from waiting list for match on ${match.date}`,
        });

        // Notify organizer
        await NotificationModel.create({
          user_id: match.organizer_id,
          match_id: matchId,
          type: 'player_promoted',
          message: 'A player was promoted from waiting list',
        });
      }
    }

    // Notify organizer
    await NotificationModel.create({
      user_id: match.organizer_id,
      match_id: matchId,
      type: 'player_left',
      message: 'A player left your match',
    });

    return { success: true };
  }
}

