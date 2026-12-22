

import type { IdentityRecord } from "../../types/identity.types";

interface UsersTableProps {
  users: IdentityRecord[];
  loading: boolean;
  search: string;
}

export default function UsersTable({
  users,
  loading,
  search,
}: UsersTableProps) {
  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    return (
      (user.displayName || user.name || "").toLowerCase().includes(searchText) ||
      (user.userPrincipalName || "").toLowerCase().includes(searchText)
    );
  });

  if (loading) {
    return <div className="inventory-message">Loading users...</div>;
  }

  if (filteredUsers.length === 0) {
    return <div className="inventory-message">No users found.</div>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email / Username</th>
            <th>Provider</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id || user.sourceObjectId}>
              <td className="finding-title">
                {user.displayName || user.name || "Unnamed user"}
              </td>

              <td>
                {user.userPrincipalName || "—"}
              </td>

              <td>
                Microsoft Entra ID
              </td>

              <td>
                <span
                  className={`inventory-status ${
                    user.isActive ? "active" : "inactive"
                  }`}
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
