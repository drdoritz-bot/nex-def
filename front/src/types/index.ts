export interface User {
  id: string;
  username: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
  status: 'ONLINE' | 'AWAY' | 'BUSY' | 'OFFLINE';
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  ownerName: string;
  participantCount: number;
  maxParticipants: number;
  createdAt: string;
  participants: Participant[];
}

export interface Participant {
  id: string;
  displayName: string;
  avatarUrl?: string;
  role: 'OWNER' | 'MODERATOR' | 'PARTICIPANT' | 'GUEST';
  isGuest: boolean;
}

export interface ChatMessage {
  id: string;
  roomCode: string;
  senderName: string;
  senderAvatarUrl?: string;
  senderId?: string;
  content: string;
  type: 'TEXT' | 'SYSTEM' | 'FILE';
  createdAt: string;
}

export interface FriendDto {
  friendshipId: string;
  userId: string;
  username: string;
  avatarUrl?: string;
  status: 'ONLINE' | 'AWAY' | 'BUSY' | 'OFFLINE';
  friendshipStatus: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'BLOCKED';
  isSender: boolean;
}

export interface ConversationDto {
  id: string;
  otherUserId: string;
  otherUsername: string;
  otherAvatarUrl?: string;
  lastMessage?: string;
  unreadCount: number;
  lastMessageAt?: string;
}

export interface DirectMessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl?: string;
  content: string;
  readByReceiver: boolean;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  type: 'FRIEND_REQUEST' | 'FRIEND_ACCEPTED' | 'PRIVATE_MESSAGE' | 'ROOM_INVITE' | 'MENTION' | 'SYSTEM';
  content: string;
  referenceId?: string;
  read: boolean;
  createdAt: string;
}

export interface FileDto {
  id: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  uploaderName: string;
  downloadUrl: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
