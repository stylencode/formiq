import { createClient } from "@/utils/supabase/server";

export default async function Page() {
  const supabase = await createClient();

  const { data: users, error, count } = await supabase
    .from("users")               // your own table, not auth.users
    .select("*", { count: "exact" });

  if (error) {
    return <pre>Error: {error.message}</pre>;
  }

  if (!users || users.length === 0) {
    return (
      <div>
        <p>No users found</p>
        <p>Count (with current RLS): {count ?? 0}</p>
        <p>
          If you expected rows: ensure you inserted into <code>public.users</code> (not
          <code>auth.users</code>) and add a SELECT policy.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2>Users</h2>
      <pre>{JSON.stringify(users, null, 2)}</pre>
      <ul>
        {users.map((u) => (
          <li key={u.id}>{u.user_name ?? u.name ?? u.email ?? "(no display field)"}</li>
        ))}
      </ul>
      <p>Total visible with current policy: {count}</p>
    </div>
  );
}
