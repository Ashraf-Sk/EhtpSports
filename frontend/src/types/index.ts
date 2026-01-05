export interface User {
  id: string;
  email: string;
  name: string;
  profile_photo?: string;
  bio?: string;
  skill_level_football: string;
  skill_level_basketball: string;
  skill_level_volleyball: string;
  skill_level_running?: string;
  skill_level_chess?: string;
  skill_level_poker?: string;
  total_matches_played: number;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  organizer_id: string;
  sport_type: string;
  date: string;
  start_time: string;
  end_time: string;
  field_id: string;
  required_players: number;
  skill_level_required?: string;
  description?: string;
  kilometers?: number;
  status: string;
  is_cancelled: boolean;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
  field_name?: string;
  field_location?: string;
}

export interface Field {
  id: string;
  name: string;
  sport_types: string[];
  capacity?: number;
  location?: string;
  created_at: string;
}

export interface MatchPlayer {
  id: string;
  match_id: string;
  user_id: string;
  joined_at: string;
  is_waiting_list: boolean;
  name?: string;
  email?: string;
  profile_photo?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  match_id?: string;
  type: string;
  message: string;
  read_status: boolean;
  created_at: string;
}

export interface CreateMatchInput {
  sport_type: 'football' | 'basketball' | 'volleyball' | 'running' | 'uno' | 'chess' | 'poker';
  date: string;
  start_time: string;
  end_time: string;
  field_id: string;
  required_players: number;
  skill_level_required?: 'beginner' | 'intermediate' | 'advanced';
  description?: string;
  kilometers?: number;
}

export interface Message {
  id: string;
  match_id: string;
  user_id: string;
  message: string;
  created_at: string;
  name?: string;
  email?: string;
  profile_photo?: string;
}

export interface Rating {
  id: string;
  rater_id: string;
  rated_id: string;
  match_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  updated_at: string;
  rater_name?: string;
  rater_profile_photo?: string;
}

export interface CreateRatingInput {
  rated_id: string;
  rating: number;
  comment?: string;
}

export interface UpdateRatingInput {
  rating?: number;
  comment?: string;
}

