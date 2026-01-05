import { FieldModel } from '../models/Field';
import { MatchModel } from '../models/Match';

export class FieldService {
  static async checkAvailability(fieldId: string, date: string, time: string) {
    const field = await FieldModel.findById(fieldId);

    if (!field) {
      throw new Error('Field not found');
    }

    // Get all matches for this field on this date
    const matches = await MatchModel.findAll({ date });
    const fieldMatches = matches.filter(m => m.field_id === fieldId && !m.is_cancelled);

    // Parse time to check
    const [checkHour, checkMinute] = time.split(':').map(Number);
    const checkTimeMinutes = checkHour * 60 + checkMinute;

    // Check conflicts
    const conflicts = fieldMatches.filter(match => {
      const [startHour, startMinute] = match.start_time.split(':').map(Number);
      const [endHour, endMinute] = match.end_time.split(':').map(Number);
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;

      return checkTimeMinutes >= startMinutes && checkTimeMinutes < endMinutes;
    });

    return {
      available: conflicts.length === 0,
      conflicts: conflicts.map(m => ({
        id: m.id,
        start_time: m.start_time,
        end_time: m.end_time,
      })),
    };
  }

  static async checkConflicts(date: string, time: string) {
    const fields = await FieldModel.findAll();
    const conflicts: any[] = [];

    for (const field of fields) {
      const availability = await this.checkAvailability(field.id, date, time);
      if (!availability.available) {
        conflicts.push({
          field_id: field.id,
          field_name: field.name,
          conflicts: availability.conflicts,
        });
      }
    }

    return conflicts;
  }
}

