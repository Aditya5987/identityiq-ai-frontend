
import api from "../api/axios";

export interface GraphSyncResult {
    usersCreated: number;
    groupsCreated: number;
    relationshipsCreated: number;
}

export interface GraphNode {
    id: string;
    type: "User" | "Group";
    label: string;
    properties: {
        displayName: string;
        email?: string;
        description?: string;
        organizationId: string;
        provider: string;
    };
}

export interface GraphEdge {
    id: string;
    source: string;
    target: string;
    type: "MEMBER_OF";
}

export interface GraphData {
    nodes: GraphNode[];
    edges: GraphEdge[];
}

export async function syncEntraGraph(): Promise<GraphSyncResult> {
    const response = await api.post("/api/graph/sync/entra");

    return response.data.data;
}

export async function getEntraGraph(): Promise<GraphData> {
    const response = await api.get("/api/graph/entra");

    return response.data.data;
}
