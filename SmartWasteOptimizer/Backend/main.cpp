
#include <iostream>
#include <vector>
#include <queue>
#include <string>
#include <algorithm>
#include <climits>
#include <functional>

using namespace std;

const int INF = INT_MAX;

// Names of our locations
string locations[] = {
    "Depot",
    "Main Street",
    "City Park",
    "Central Market"
};

// Dijkstra's Algorithm
void dijkstra(int source, int destination,
              vector<vector<pair<int, int>>>& graph) {

    int n = graph.size();

    vector<int> distance(n, INF);
    vector<int> parent(n, -1);

    priority_queue<
        pair<int, int>,
        vector<pair<int, int>>,
        greater<pair<int, int>>
    > pq;

    distance[source] = 0;
    pq.push({0, source});

    while (!pq.empty()) {

        int currentDistance = pq.top().first;
        int currentNode = pq.top().second;

        pq.pop();

        if (currentDistance > distance[currentNode])
            continue;

        for (auto edge : graph[currentNode]) {

            int nextNode = edge.first;
            int weight = edge.second;

            if (distance[currentNode] + weight
                < distance[nextNode]) {

                distance[nextNode] =
                    distance[currentNode] + weight;

                parent[nextNode] = currentNode;

                pq.push({
                    distance[nextNode],
                    nextNode
                });
            }
        }
    }

    if (distance[destination] == INF) {
        cout << "No route found!" << endl;
        return;
    }

    // Reconstruct the shortest path
    vector<int> path;

    int current = destination;

    while (current != -1) {
        path.push_back(current);
        current = parent[current];
    }

    reverse(path.begin(), path.end());

    cout << "\nShortest Route: ";

    for (int i = 0; i < path.size(); i++) {

        cout << locations[path[i]];

        if (i != path.size() - 1)
            cout << " -> ";
    }

    cout << "\nTotal Distance: "
         << distance[destination] << " km" << endl;
}

int main() {

    // Create graph
    int n = 4;

    vector<vector<pair<int, int>>> graph(n);

    // Add roads (undirected graph)
    graph[0].push_back({1, 4});
    graph[1].push_back({0, 4});

    graph[0].push_back({2, 2});
    graph[2].push_back({0, 2});

    graph[2].push_back({1, 1});
    graph[1].push_back({2, 1});

    graph[1].push_back({3, 5});
    graph[3].push_back({1, 5});

    graph[2].push_back({3, 8});
    graph[3].push_back({2, 8});

    cout << "SMART WASTE ROUTE OPTIMIZER\n";

    dijkstra(0, 3, graph);

    return 0;
}
