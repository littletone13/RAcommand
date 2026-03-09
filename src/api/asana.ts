import { apiConfig } from "../config.js";
import { AsanaProject, AsanaTask } from "../types.js";

async function asanaFetch(path: string, options: RequestInit = {}) {
  const { baseUrl, accessToken } = apiConfig.asana;

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(
      `Asana API error: ${res.status} ${await res.text()}`
    );
  }

  const json = await res.json();
  return json.data;
}

export async function getProject(projectId: string): Promise<AsanaProject> {
  const project = await asanaFetch(`/projects/${projectId}`);
  const tasks = await getProjectTasks(projectId);

  return {
    gid: project.gid,
    name: project.name || "",
    notes: project.notes || "",
    status: project.current_status?.text || project.current_status_update?.title || "active",
    dueDate: project.due_date || undefined,
    customFields: extractAsanaCustomFields(project.custom_fields || []),
    tasks,
  };
}

export async function getProjectTasks(
  projectId: string
): Promise<AsanaTask[]> {
  const tasks = await asanaFetch(
    `/projects/${projectId}/tasks?opt_fields=name,completed,due_on,assignee.name,notes`
  );

  return (tasks || []).map(
    (t: Record<string, unknown>) =>
      ({
        gid: t.gid as string,
        name: (t.name || "") as string,
        completed: Boolean(t.completed),
        dueDate: (t.due_on || undefined) as string | undefined,
        assignee: (t.assignee as Record<string, string>)?.name || undefined,
        notes: (t.notes || undefined) as string | undefined,
      }) as AsanaTask
  );
}

export async function createProject(
  name: string,
  notes: string,
  teamId?: string
): Promise<string> {
  const { workspaceId } = apiConfig.asana;

  const body: Record<string, unknown> = {
    name,
    notes,
    workspace: workspaceId,
    layout: "board",
  };
  if (teamId) body.team = teamId;

  const project = await asanaFetch("/projects", {
    method: "POST",
    body: JSON.stringify({ data: body }),
  });

  return project.gid;
}

export async function createTask(
  projectId: string,
  name: string,
  notes?: string,
  dueDate?: string
): Promise<string> {
  const task = await asanaFetch("/tasks", {
    method: "POST",
    body: JSON.stringify({
      data: {
        name,
        notes: notes || "",
        projects: [projectId],
        due_on: dueDate || undefined,
      },
    }),
  });

  return task.gid;
}

function extractAsanaCustomFields(
  fields: Array<Record<string, unknown>>
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const f of fields) {
    const name = (f.name || "") as string;
    const value =
      (f.display_value as string) ||
      (f.text_value as string) ||
      (f.number_value?.toString()) ||
      "";
    if (name && value) result[name] = value;
  }
  return result;
}
