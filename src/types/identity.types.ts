

export interface IdentityRecord {
  id?: string;
  displayName?: string;
  userPrincipalName?: string;
  name?: string;
  sourceObjectId?: string;
  provider?: string;
  type?: "user" | "group" | "relationship";
  isActive?: boolean;
  organizationId?: string;
}

export interface IdentityInventory {
  users: IdentityRecord[];
  groups: IdentityRecord[];
}
