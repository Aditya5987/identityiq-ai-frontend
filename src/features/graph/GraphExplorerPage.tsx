
import { useCallback, useEffect, useState } from "react";

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    type Node,
    type Edge
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import {
    syncEntraGraph,
    getEntraGraph,
    type GraphData,
    type GraphNode
} from "../../services/graph.service";

interface GraphExplorerPageProps {
    integrationConfigured: boolean;
}

function GraphExplorerPage({
    integrationConfigured
}: GraphExplorerPageProps) {

    const [syncing, setSyncing] = useState(false);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [graphData, setGraphData] = useState<GraphData>({
        nodes: [],
        edges: []
    });

    const [selectedNode, setSelectedNode] =
        useState<GraphNode | null>(null);

    const [counts, setCounts] = useState({
        usersCreated: 0,
        groupsCreated: 0,
        relationshipsCreated: 0
    });

    const [nodes, setNodes, onNodesChange] =
        useNodesState<Node>([]);

    const [edges, setEdges, onEdgesChange] =
        useEdgesState<Edge>([]);

    // Load graph data from Neo4j
    const loadGraph = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const graph: GraphData = await getEntraGraph();

            setGraphData(graph);

            const users = graph.nodes.filter(
                item => item.type === "User"
            );

            const groups = graph.nodes.filter(
                item => item.type === "Group"
            );

            // Create React Flow nodes
            const flowNodes: Node[] = graph.nodes.map(item => {

                const isGroup = item.type === "Group";

                const index = isGroup
                    ? groups.findIndex(group => group.id === item.id)
                    : users.findIndex(user => user.id === item.id);

                return {
                    id: item.id,

                    position: {
                        x: isGroup
                            ? 900
                            : 80 + (index % 3) * 250,

                        y: isGroup
                            ? 80 + index * 140
                            : 80 + Math.floor(index / 3) * 130
                    },

                    data: {
                        label: item.label
                    },

                    style: {
                        background: isGroup
                            ? "#dbeafe"
                            : "#dcfce7",

                        color: "#172033",

                        border: isGroup
                            ? "2px solid #2563eb"
                            : "2px solid #16a34a",

                        borderRadius: 8,
                        padding: 14,
                        width: 190,
                        fontSize: 13,
                        fontWeight: 600,
                        textAlign: "center" as const,
                        cursor: "pointer"
                    }
                };
            });

            // Create React Flow edges
            const flowEdges: Edge[] = graph.edges.map(item => ({
                id: item.id,
                source: item.source,
                target: item.target,
                type: "smoothstep",

                style: {
                    stroke: "#64748b",
                    strokeWidth: 1.5
                }
            }));

            setNodes(flowNodes);
            setEdges(flowEdges);

        } catch (err: any) {

            console.error("Failed to load Entra graph:", err);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Failed to load identity graph."
            );

        } finally {
            setLoading(false);
        }

    }, [setNodes, setEdges]);

    // Load graph when component opens
    useEffect(() => {
        void loadGraph();
    }, [loadGraph]);

    // Synchronize Entra data into Neo4j
    const handleSync = async () => {

        try {
            setSyncing(true);
            setError("");
            setSuccess("");

            const result = await syncEntraGraph();

            setCounts(result);

            setSelectedNode(null);

            await loadGraph();

            setSuccess(
                "Microsoft Entra graph synchronized successfully."
            );

        } catch (err: any) {

            console.error("Graph synchronization failed:", err);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Graph synchronization failed."
            );

        } finally {
            setSyncing(false);
        }
    };

    // Handle clicking a graph node
    const handleNodeClick = (_event: React.MouseEvent, node: Node) => {

        const selected = graphData.nodes.find(
            item => item.id === node.id
        );

        setSelectedNode(selected ?? null);
    };

    // Get memberships for selected user
    const selectedUserGroups = selectedNode?.type === "User"
        ? graphData.edges
            .filter(edge => edge.source === selectedNode.id)
            .map(edge => graphData.nodes.find(
                item => item.id === edge.target
            ))
            .filter((item): item is GraphNode => Boolean(item))
        : [];

    // Get members for selected group
    const selectedGroupMembers = selectedNode?.type === "Group"
        ? graphData.edges
            .filter(edge => edge.target === selectedNode.id)
            .map(edge => graphData.nodes.find(
                item => item.id === edge.source
            ))
            .filter((item): item is GraphNode => Boolean(item))
        : [];

    return (

        <section className="dashboard graph-explorer">

            {/* Page Header */}

            <div className="page-heading">

                <div>

                    <p className="eyebrow">
                        IDENTITYIQ GRAPH INTELLIGENCE
                    </p>

                    <h1>Graph Explorer</h1>

                    <p className="subtitle">
                        Explore identity relationships and group memberships.
                    </p>

                </div>

                <button
                    onClick={handleSync}
                    disabled={syncing || !integrationConfigured}
                >
                    {syncing
                        ? "Synchronizing..."
                        : "Sync Entra Graph"}
                </button>

            </div>

            {/* Messages */}

            {!integrationConfigured && (
                <p className="error-message">
                    Configure a Microsoft Entra integration before synchronizing.
                </p>
            )}

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="success-message" role="status">
                    {success}
                </p>
            )}

            {/* Statistics */}

            <div className="graph-stats">

                <div className="stat-card">
                    <p>Users synchronized</p>
                    <h2>{counts.usersCreated}</h2>
                </div>

                <div className="stat-card">
                    <p>Groups synchronized</p>
                    <h2>{counts.groupsCreated}</h2>
                </div>

                <div className="stat-card">
                    <p>Membership relationships</p>
                    <h2>{counts.relationshipsCreated}</h2>
                </div>

            </div>

            {/* Graph Visualization */}

            <div className="graph-visualization">

                <h2>Identity Relationship Graph</h2>

                <p>
                    {loading
                        ? "Loading identity graph..."
                        : `Showing ${nodes.length} identities and ${edges.length} relationships.`}
                </p>

                {/* Legend */}

                <div style={{
                    display: "flex",
                    gap: "24px",
                    marginBottom: "16px"
                }}>

                    <span>
                        🟢 Users
                    </span>

                    <span>
                        🔵 Groups
                    </span>

                </div>

                {/* React Flow */}

                <div style={{
                    height: "650px",
                    width: "100%",
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "1px solid #334155"
                }}>

                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onNodeClick={handleNodeClick}
                        fitView
                        fitViewOptions={{
                            padding: 0.2
                        }}
                        minZoom={0.2}
                        maxZoom={2}
                    >

                        <Background gap={20} />

                        <Controls />

                        <MiniMap
                            nodeColor={node =>
                                node.position.x >= 900
                                    ? "#2563eb"
                                    : "#16a34a"
                            }
                        />

                    </ReactFlow>

                </div>

            </div>

            {/* Identity Details Panel */}

            {selectedNode && (

                <div
                    className="graph-visualization"
                    style={{
                        marginTop: "24px",
                        padding: "24px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "10px"
                    }}
                >

                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px"
                    }}>

                        <div>

                            <p className="eyebrow">
                                IDENTITY DETAILS
                            </p>

                            <h2>{selectedNode.label}</h2>

                        </div>

                        <button
                            onClick={() => setSelectedNode(null)}
                        >
                            Close
                        </button>

                    </div>

                    <hr />

                    <p>
                        <strong>Identity type:</strong>{" "}
                        {selectedNode.type}
                    </p>

                    <p>
                        <strong>Provider:</strong>{" "}
                        {selectedNode.properties.provider}
                    </p>

                    <p>
                        <strong>Organization ID:</strong>{" "}
                        {selectedNode.properties.organizationId}
                    </p>

                    {/* User Details */}

                    {selectedNode.type === "User" && (

                        <>

                            <p>
                                <strong>Email / UPN:</strong>{" "}
                                {selectedNode.properties.email || "Not available"}
                            </p>

                            <h3>
                                Group Memberships ({selectedUserGroups.length})
                            </h3>

                            {selectedUserGroups.length > 0 ? (

                                <ul>
                                    {selectedUserGroups.map(group => (
                                        <li key={group.id}>
                                            {group.label}
                                        </li>
                                    ))}
                                </ul>

                            ) : (

                                <p>
                                    This user does not have any group memberships.
                                </p>

                            )}

                        </>

                    )}

                    {/* Group Details */}

                    {selectedNode.type === "Group" && (

                        <>

                            <p>
                                <strong>Description:</strong>{" "}
                                {selectedNode.properties.description || "Not available"}
                            </p>

                            <h3>
                                Group Members ({selectedGroupMembers.length})
                            </h3>

                            {selectedGroupMembers.length > 0 ? (

                                <ul>
                                    {selectedGroupMembers.map(user => (
                                        <li key={user.id}>
                                            {user.label}
                                        </li>
                                    ))}
                                </ul>

                            ) : (

                                <p>
                                    This group does not have any members.
                                </p>

                            )}

                        </>

                    )}

                </div>

            )}

        </section>

    );
}

export default GraphExplorerPage;
