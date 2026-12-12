/**
 * 011 owns profile photos; 020 widens who may load them (V26-106, 020 REQ-16): an HV who meets another HV in the online city
 * sees that HV's "Hồ sơ" card with avatar and cover. Declared here so 011 needs no 020 code; bound by 020's `CityModule`.
 */
export interface PhotoViewers {
  /** `viewerId` currently sees `ownerId` in the workspace's city (both are there right now). */
  sees(workspaceId: string, viewerId: string, ownerId: string): boolean;
}

export const PHOTO_VIEWERS = Symbol('PHOTO_VIEWERS');
