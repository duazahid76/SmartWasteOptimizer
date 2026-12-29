
#include "../Libraries/crow_all.h"
#include <vector>
#include <string>
#include <queue>
#include <algorithm>
#include <climits>
#include <functional>
#include <sqlite3.h>
#include <sstream>

using namespace std;

struct Bin
{
    string id;
    string location;
    int fill;
};
const int INF = INT_MAX;
string locations[] = {
    "Depot",
    "Main Street",
    "City Park",
    "Central Market",
    "School Road",
    "University Road",
    "Hospital",
    "Shopping Mall"
};

void dijkstra(
    int source,
    int destination,
    vector<vector<pair<int, int>>>& graph,
    vector<int>& shortestPath,
    int& shortestDistance
) {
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
            int neighbor = edge.first;
            int weight = edge.second;

            int newDistance = currentDistance + weight;

            if (newDistance < distance[neighbor]) {
                distance[neighbor] = newDistance;
                parent[neighbor] = currentNode;
                pq.push({newDistance, neighbor});
            }
        }
    }

    shortestDistance = distance[destination];
    shortestPath.clear();

    if (shortestDistance == INF)
        return;

    int current = destination;

    while (current != -1) {
        shortestPath.push_back(current);
        current = parent[current];
    }

    reverse(shortestPath.begin(), shortestPath.end());
}
void initializeDatabase()
{
    sqlite3* db;

    int result = sqlite3_open("Database/waste.db", &db);

    if (result != SQLITE_OK)
    {
        cout << "Database connection failed: "
             << sqlite3_errmsg(db) << endl;
        return;
    }
const char* sql =
    "CREATE TABLE IF NOT EXISTS bins ("
    "id TEXT PRIMARY KEY, "
    "location TEXT NOT NULL, "
    "fill INTEGER NOT NULL);"

    "CREATE TABLE IF NOT EXISTS trucks ("
    "id TEXT PRIMARY KEY, "
    "capacity INTEGER NOT NULL, "
    "location TEXT NOT NULL DEFAULT 'Depot', "
    "available INTEGER NOT NULL DEFAULT 1);"

    "CREATE TABLE IF NOT EXISTS assignments ("
    "id INTEGER PRIMARY KEY AUTOINCREMENT, "
    "truck_id TEXT NOT NULL, "
    "bin_ids TEXT NOT NULL, "
    "total_load INTEGER NOT NULL, "
    "status TEXT NOT NULL DEFAULT 'Active', "
    "completed_at TEXT DEFAULT NULL);";

    result = sqlite3_exec(db, sql, nullptr, nullptr, nullptr);
    sqlite3_exec(
    db,
    "ALTER TABLE trucks ADD COLUMN available INTEGER NOT NULL DEFAULT 1;",
    nullptr,
    nullptr,
    nullptr
);

    if (result != SQLITE_OK)
    {
        cout << "Table creation failed: "
             << sqlite3_errmsg(db) << endl;
    }
    else
    {
        cout << "SQLite database connected successfully!" << endl;
    }
const char* alterSQL =
    "ALTER TABLE assignments "
    "ADD COLUMN status TEXT NOT NULL DEFAULT 'Active';";

char* errorMessage = nullptr;

int alterResult = sqlite3_exec(
    db,
    alterSQL,
    nullptr,
    nullptr,
    &errorMessage
);

if (alterResult != SQLITE_OK) {
    if (errorMessage != nullptr &&
        string(errorMessage).find("duplicate column name") == string::npos) {

        cout << "Database migration error: "
             << errorMessage << endl;
    }

    sqlite3_free(errorMessage);
}
const char* timestampSQL =
    "ALTER TABLE assignments "
    "ADD COLUMN completed_at TEXT DEFAULT NULL;";

char* timestampError = nullptr;

int timestampResult = sqlite3_exec(
    db,
    timestampSQL,
    nullptr,
    nullptr,
    &timestampError
);

if (timestampResult != SQLITE_OK) {
    if (timestampError != nullptr &&
        string(timestampError).find("duplicate column name") == string::npos) {

        cout << "Timestamp migration error: "
             << timestampError << endl;
    }

    sqlite3_free(timestampError);
}
const char* truckLocationSQL =
    "ALTER TABLE trucks "
    "ADD COLUMN location TEXT NOT NULL DEFAULT 'Depot';";

char* truckLocationError = nullptr;

int truckLocationResult = sqlite3_exec(
    db,
    truckLocationSQL,
    nullptr,
    nullptr,
    &truckLocationError
);

if (truckLocationResult != SQLITE_OK)
{
    if (truckLocationError != nullptr &&
        string(truckLocationError).find("duplicate column name") == string::npos)
    {
        cout << "Truck location migration error: "
             << truckLocationError << endl;
    }

    sqlite3_free(truckLocationError);
}
    sqlite3_close(db);
}

vector<Bin> bins = {
    {"BIN001", "Main Street", 85},
    {"BIN002", "City Park", 45},
    {"BIN003", "Central Market", 20}
};

void saveInitialBinsToDatabase()
{
    sqlite3* db;

    sqlite3_open("Database/waste.db", &db);

    const char* sql =
        "INSERT OR IGNORE INTO bins (id, location, fill) "
        "VALUES (?, ?, ?);";

    sqlite3_stmt* stmt;

    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    for (const Bin& bin : bins)
    {
        sqlite3_bind_text(stmt, 1, bin.id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, bin.location.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, bin.fill);

        sqlite3_step(stmt);
        sqlite3_reset(stmt);
        sqlite3_clear_bindings(stmt);
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    cout << "Initial bins saved to database!" << endl;
}

int main()
{
    
     initializeDatabase();
    crow::SimpleApp app;
  vector<vector<pair<int, int>>> graph(8);

// Depot - Main Street
graph[0].push_back({1, 4});
graph[1].push_back({0, 4});

// Depot - City Park
graph[0].push_back({2, 2});
graph[2].push_back({0, 2});

// City Park - Main Street
graph[2].push_back({1, 1});
graph[1].push_back({2, 1});

// Main Street - Central Market
graph[1].push_back({3, 5});
graph[3].push_back({1, 5});

// City Park - Central Market
graph[2].push_back({3, 8});
graph[3].push_back({2, 8});

// Main Street - School Road
graph[1].push_back({4, 3});
graph[4].push_back({1, 3});

// City Park - School Road
graph[2].push_back({4, 4});
graph[4].push_back({2, 4});

// School Road - University Road
graph[4].push_back({5, 2});
graph[5].push_back({4, 2});

// University Road - Hospital
graph[5].push_back({6, 3});
graph[6].push_back({5, 3});

// Hospital - Shopping Mall
graph[6].push_back({7, 2});
graph[7].push_back({6, 2});

// Central Market - Shopping Mall
graph[3].push_back({7, 3});
graph[7].push_back({3, 3});

// University Road - Central Market
graph[5].push_back({3, 4});
graph[3].push_back({5, 4});

// Homepage
    CROW_ROUTE(app, "/")([]()
    {
        return "Smart Waste Optimizer Backend is Running!";
    });

 
// Get all waste bins from SQLite
CROW_ROUTE(app, "/bins").methods("GET"_method)
([]()
{
    sqlite3* db;
    sqlite3_open("Database/waste.db", &db);

    const char* sql = "SELECT id, location, fill FROM bins;";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    crow::json::wvalue result;
    int i = 0;

    while (sqlite3_step(stmt) == SQLITE_ROW)
    {
        result[i]["id"] =
            reinterpret_cast<const char*>(
                sqlite3_column_text(stmt, 0));

        result[i]["location"] =
            reinterpret_cast<const char*>(
                sqlite3_column_text(stmt, 1));

        result[i]["fill"] =
            sqlite3_column_int(stmt, 2);

        i++;
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    crow::response res(result);
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});

    // Add a new waste bin to SQLite
    CROW_ROUTE(app, "/bins").methods("POST"_method)
    ([](const crow::request& req)
    {
        auto data = crow::json::load(req.body);

        if (!data)
            return crow::response(400, "Invalid JSON");

        string id = data["id"].s();
        string location = data["location"].s();
        int fill = data["fill"].i();

        if (id.empty() || location.empty() || fill < 0 || fill > 100)
            return crow::response(400, "Invalid bin details");

        sqlite3* db;
        int result = sqlite3_open("Database/waste.db", &db);

        if (result != SQLITE_OK)
        {
            string error = sqlite3_errmsg(db);
            sqlite3_close(db);
            return crow::response(500, error);
        }

        const char* sql =
            "INSERT INTO bins (id, location, fill) VALUES (?, ?, ?);";

        sqlite3_stmt* stmt;

        sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

        sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_text(stmt, 2, location.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 3, fill);

        result = sqlite3_step(stmt);

        sqlite3_finalize(stmt);
        sqlite3_close(db);

        if (result != SQLITE_DONE)
        {
            if (result == SQLITE_CONSTRAINT)
                return crow::response(409, "Bin ID already exists");

            return crow::response(500, "Failed to add bin");
        }

        crow::response res(201, "Bin added successfully!");
        res.add_header("Access-Control-Allow-Origin", "*");

        return res;
    });

   
// Get all trucks from SQLite
CROW_ROUTE(app, "/trucks").methods("GET"_method)
([]()
{
    sqlite3* db;
    sqlite3_open("Database/waste.db", &db);

    const char* sql = "SELECT id, capacity, location, available FROM trucks;";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    crow::json::wvalue result(crow::json::wvalue::list{});
    int i = 0;

    while (sqlite3_step(stmt) == SQLITE_ROW)
    {
        result[i]["id"] =
            reinterpret_cast<const char*>(
                sqlite3_column_text(stmt, 0));

        result[i]["capacity"] =
            sqlite3_column_int(stmt, 1);
result[i]["location"] =
    reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2));
    result[i]["available"] =
    sqlite3_column_int(stmt, 3);
        i++;
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    crow::response res(result);
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});
//add a new truck to sqlite
CROW_ROUTE(app, "/assignments")
.methods("POST"_method)
([](const crow::request& req)
{
    auto data = crow::json::load(req.body);

    if (!data) {
        return crow::response(400, "Invalid JSON");
    }

    string truck_id = data["truck_id"].s();
    string bin_ids = data["bin_ids"].s();
    int total_load = data["total_load"].i();

    sqlite3* db;

    if (sqlite3_open("Database/waste.db", &db) != SQLITE_OK) {
        string error = sqlite3_errmsg(db);
        sqlite3_close(db);
        return crow::response(500, error);
    }

    sqlite3_exec(db, "BEGIN TRANSACTION;", nullptr, nullptr, nullptr);

    // Check whether the truck exists and is available
    sqlite3_stmt* checkStmt;

    sqlite3_prepare_v2(
        db,
        "SELECT available FROM trucks WHERE id = ?;",
        -1, &checkStmt, nullptr
    );

    sqlite3_bind_text(
        checkStmt, 1, truck_id.c_str(), -1, SQLITE_TRANSIENT
    );

    bool truckAvailable =
        sqlite3_step(checkStmt) == SQLITE_ROW &&
        sqlite3_column_int(checkStmt, 0) == 1;

    sqlite3_finalize(checkStmt);

    if (!truckAvailable) {
        sqlite3_exec(db, "ROLLBACK;", nullptr, nullptr, nullptr);
        sqlite3_close(db);
        return crow::response(400, "Truck does not exist or is unavailable");
    }

    // Save assignment
    sqlite3_stmt* stmt;

    const char* sql =
        "INSERT INTO assignments (truck_id, bin_ids, total_load) "
        "VALUES (?, ?, ?);";

    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    sqlite3_bind_text(stmt, 1, truck_id.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_text(stmt, 2, bin_ids.c_str(), -1, SQLITE_TRANSIENT);
    sqlite3_bind_int(stmt, 3, total_load);

    int result = sqlite3_step(stmt);

    sqlite3_finalize(stmt);

    if (result != SQLITE_DONE) {
        sqlite3_exec(db, "ROLLBACK;", nullptr, nullptr, nullptr);
        sqlite3_close(db);
        return crow::response(500, "Failed to save assignment");
    }

    // Mark truck unavailable
    sqlite3_stmt* updateStmt;

    sqlite3_prepare_v2(
        db,
        "UPDATE trucks SET available = 0 WHERE id = ?;",
        -1, &updateStmt, nullptr
    );

    sqlite3_bind_text(
        updateStmt, 1, truck_id.c_str(), -1, SQLITE_TRANSIENT
    );

    result = sqlite3_step(updateStmt);

    sqlite3_finalize(updateStmt);

    if (result != SQLITE_DONE) {
        sqlite3_exec(db, "ROLLBACK;", nullptr, nullptr, nullptr);
        sqlite3_close(db);
        return crow::response(500, "Failed to update truck availability");
    }

    sqlite3_exec(db, "COMMIT;", nullptr, nullptr, nullptr);

    sqlite3_close(db);

    crow::response res(200, "Assignment saved successfully");
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});
// Get all collection assignments from SQLite
CROW_ROUTE(app, "/assignments").methods("GET"_method)
([]()
{
    sqlite3* db;
    sqlite3_open("Database/waste.db", &db);

    const char* sql =
        "SELECT id, truck_id, bin_ids, total_load, status, completed_at "
"FROM assignments;";

    sqlite3_stmt* stmt;
    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    crow::json::wvalue result(crow::json::wvalue::list{});

    int i = 0;

    while (sqlite3_step(stmt) == SQLITE_ROW)
    {
        result[i]["id"] = sqlite3_column_int(stmt, 0);

        result[i]["truck_id"] =
            reinterpret_cast<const char*>(sqlite3_column_text(stmt, 1));

        result[i]["bin_ids"] =
            reinterpret_cast<const char*>(sqlite3_column_text(stmt, 2));

        result[i]["total_load"] =
            sqlite3_column_int(stmt, 3);
result[i]["status"] =
    reinterpret_cast<const char*>(sqlite3_column_text(stmt, 4));
    const unsigned char* completedAt =
    sqlite3_column_text(stmt, 5);

if (completedAt != nullptr)
{
    result[i]["completed_at"] =
        reinterpret_cast<const char*>(completedAt);
}
else
{
    result[i]["completed_at"] = nullptr;
}
        i++;
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    crow::response res(result);
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});

// POST /assignments/complete

CROW_ROUTE(app, "/assignments/complete")
.methods("POST"_method)
([](const crow::request& req)
{
    auto data = crow::json::load(req.body);

    if (!data || !data.has("id"))
    {
        crow::response res(400, "Invalid assignment ID");
        res.add_header("Access-Control-Allow-Origin", "*");
        return res;
    }

    int assignment_id = data["id"].i();

    sqlite3* db = nullptr;

    if (sqlite3_open("Database/waste.db", &db) != SQLITE_OK)
    {
        string error = sqlite3_errmsg(db);
        if (db) sqlite3_close(db);

        crow::response res(500, error);
        res.add_header("Access-Control-Allow-Origin", "*");
        return res;
    }

    // Begin transaction
    sqlite3_exec(db, "BEGIN TRANSACTION;", nullptr, nullptr, nullptr);

    // Helper for rolling back failed operations
    auto fail = [&](int code, const string& message)
    {
        sqlite3_exec(db, "ROLLBACK;", nullptr, nullptr, nullptr);
        sqlite3_close(db);

        crow::response res(code, message);
        res.add_header("Access-Control-Allow-Origin", "*");
        return res;
    };

    // Retrieve the active assignment
    const char* selectSQL =
        "SELECT truck_id, bin_ids "
        "FROM assignments "
        "WHERE id = ? AND status = 'Active';";

    sqlite3_stmt* selectStmt = nullptr;

    if (sqlite3_prepare_v2(db, selectSQL, -1, &selectStmt, nullptr) != SQLITE_OK)
        return fail(500, "Failed to retrieve assignment");

    sqlite3_bind_int(selectStmt, 1, assignment_id);

    if (sqlite3_step(selectStmt) != SQLITE_ROW)
    {
        sqlite3_finalize(selectStmt);
        return fail(404, "Active assignment not found");
    }

    string truck_id =
        reinterpret_cast<const char*>(
            sqlite3_column_text(selectStmt, 0));

    string bin_ids =
        reinterpret_cast<const char*>(
            sqlite3_column_text(selectStmt, 1));

    sqlite3_finalize(selectStmt);

    // Prepare bin update statement
    const char* binSQL =
        "UPDATE bins SET fill = 0 WHERE id = ?;";

    sqlite3_stmt* binStmt = nullptr;

    if (sqlite3_prepare_v2(db, binSQL, -1, &binStmt, nullptr) != SQLITE_OK)
        return fail(500, "Failed to prepare bin update");

    // Separate comma-separated bin IDs
    stringstream ss(bin_ids);
    string bin_id;

    while (getline(ss, bin_id, ','))
    {
        // Remove surrounding spaces
        size_t start = bin_id.find_first_not_of(" \t");
        size_t end = bin_id.find_last_not_of(" \t");

        if (start == string::npos)
        {
            sqlite3_finalize(binStmt);
            return fail(400, "Invalid bin ID in assignment");
        }

        bin_id = bin_id.substr(start, end - start + 1);

        sqlite3_reset(binStmt);
        sqlite3_clear_bindings(binStmt);

        sqlite3_bind_text(
            binStmt, 1, bin_id.c_str(), -1, SQLITE_TRANSIENT
        );

        if (sqlite3_step(binStmt) != SQLITE_DONE ||
            sqlite3_changes(db) != 1)
        {
            sqlite3_finalize(binStmt);
            return fail(500, "Failed to empty assigned bin");
        }
    }

    sqlite3_finalize(binStmt);

    // Make truck available again
    const char* truckSQL =
        "UPDATE trucks SET available = 1 WHERE id = ?;";

    sqlite3_stmt* truckStmt = nullptr;

    if (sqlite3_prepare_v2(db, truckSQL, -1, &truckStmt, nullptr) != SQLITE_OK)
        return fail(500, "Failed to prepare truck update");

    sqlite3_bind_text(
        truckStmt, 1, truck_id.c_str(), -1, SQLITE_TRANSIENT
    );

    int truckResult = sqlite3_step(truckStmt);
    bool truckUpdated =
        truckResult == SQLITE_DONE && sqlite3_changes(db) == 1;

    sqlite3_finalize(truckStmt);

    if (!truckUpdated)
        return fail(500, "Failed to make truck available");

    // Mark assignment completed and record completion time
    const char* assignmentSQL =
        "UPDATE assignments "
        "SET status = 'Completed', "
        "completed_at = datetime('now', 'localtime') "
        "WHERE id = ? AND status = 'Active';";

    sqlite3_stmt* assignmentStmt = nullptr;

    if (sqlite3_prepare_v2(
        db, assignmentSQL, -1, &assignmentStmt, nullptr
    ) != SQLITE_OK)
        return fail(500, "Failed to prepare assignment update");

    sqlite3_bind_int(assignmentStmt, 1, assignment_id);

    int assignmentResult = sqlite3_step(assignmentStmt);
    bool assignmentUpdated =
        assignmentResult == SQLITE_DONE &&
        sqlite3_changes(db) == 1;

    sqlite3_finalize(assignmentStmt);

    if (!assignmentUpdated)
        return fail(500, "Failed to complete assignment");

    // Save all changes
    if (sqlite3_exec(db, "COMMIT;", nullptr, nullptr, nullptr) != SQLITE_OK)
        return fail(500, "Failed to save collection changes");

    sqlite3_close(db);

    crow::response res(200, "Collection completed successfully");
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});

// Update an existing truck in SQLite
CROW_ROUTE(app, "/trucks/update").methods("POST"_method)
([](const crow::request& req)
{
    auto data = crow::json::load(req.body);

    if (!data)
        return crow::response(400, "Invalid JSON");

    string id = data["id"].s();
    int capacity = data["capacity"].i();

    if (id.empty() || capacity <= 0)
        return crow::response(400, "Invalid truck details");

    sqlite3* db;
    int result = sqlite3_open("Database/waste.db", &db);

    if (result != SQLITE_OK)
    {
        string error = sqlite3_errmsg(db);
        sqlite3_close(db);
        return crow::response(500, error);
    }

    const char* sql =
        "UPDATE trucks SET capacity = ? WHERE id = ?;";

    sqlite3_stmt* stmt;

    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    sqlite3_bind_int(stmt, 1, capacity);
    sqlite3_bind_text(stmt, 2, id.c_str(), -1, SQLITE_TRANSIENT);

    result = sqlite3_step(stmt);

    int changes = sqlite3_changes(db);

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    if (result != SQLITE_DONE)
        return crow::response(500, "Failed to update truck");

    if (changes == 0)
        return crow::response(404, "Truck not found");

    crow::response res(200, "Truck updated successfully!");
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});

// Delete a truck from SQLite
CROW_ROUTE(app, "/trucks/delete").methods("POST"_method)
([](const crow::request& req)
{
    auto data = crow::json::load(req.body);

    if (!data)
        return crow::response(400, "Invalid JSON");

    string id = data["id"].s();

    if (id.empty())
        return crow::response(400, "Invalid truck ID");

    sqlite3* db;
    int result = sqlite3_open("Database/waste.db", &db);

    if (result != SQLITE_OK)
    {
        string error = sqlite3_errmsg(db);
        sqlite3_close(db);
        return crow::response(500, error);
    }

    const char* sql = "DELETE FROM trucks WHERE id = ?;";

    sqlite3_stmt* stmt;

    sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);

    result = sqlite3_step(stmt);

    int changes = sqlite3_changes(db);

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    if (result != SQLITE_DONE)
        return crow::response(500, "Failed to delete truck");

    if (changes == 0)
        return crow::response(404, "Truck not found");

    crow::response res(200, "Truck deleted successfully!");
    res.add_header("Access-Control-Allow-Origin", "*");

    return res;
});

    // Update an existing waste bin in SQLite
    CROW_ROUTE(app, "/bins/update").methods("POST"_method)
    ([](const crow::request& req)
    {
        auto data = crow::json::load(req.body);

        if (!data)
            return crow::response(400, "Invalid JSON");

        string id = data["id"].s();
        string location = data["location"].s();
        int fill = data["fill"].i();

        if (id.empty() || location.empty() || fill < 0 || fill > 100)
            return crow::response(400, "Invalid bin details");

        sqlite3* db;
        int result = sqlite3_open("Database/waste.db", &db);

        if (result != SQLITE_OK)
        {
            string error = sqlite3_errmsg(db);
            sqlite3_close(db);
            return crow::response(500, error);
        }

        const char* sql =
            "UPDATE bins SET location = ?, fill = ? WHERE id = ?;";

        sqlite3_stmt* stmt;

        sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

        sqlite3_bind_text(stmt, 1, location.c_str(), -1, SQLITE_TRANSIENT);
        sqlite3_bind_int(stmt, 2, fill);
        sqlite3_bind_text(stmt, 3, id.c_str(), -1, SQLITE_TRANSIENT);

        result = sqlite3_step(stmt);

        int changes = sqlite3_changes(db);

        sqlite3_finalize(stmt);
        sqlite3_close(db);

        if (result != SQLITE_DONE)
            return crow::response(500, "Failed to update bin");

        if (changes == 0)
            return crow::response(404, "Bin not found");

        crow::response res(200, "Bin updated successfully!");
        res.add_header("Access-Control-Allow-Origin", "*");

        return res;
    });

   
    // Delete a waste bin from SQLite
    CROW_ROUTE(app, "/bins/delete").methods("POST"_method)
    ([](const crow::request& req)
    {
        auto data = crow::json::load(req.body);

        if (!data)
            return crow::response(400, "Invalid JSON");

        string id = data["id"].s();

        if (id.empty())
            return crow::response(400, "Invalid bin ID");

        sqlite3* db;
        int result = sqlite3_open("Database/waste.db", &db);

        if (result != SQLITE_OK)
        {
            string error = sqlite3_errmsg(db);
            sqlite3_close(db);
            return crow::response(500, error);
        }

        const char* sql = "DELETE FROM bins WHERE id = ?;";

        sqlite3_stmt* stmt;

        sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

        sqlite3_bind_text(stmt, 1, id.c_str(), -1, SQLITE_TRANSIENT);

        result = sqlite3_step(stmt);

        int changes = sqlite3_changes(db);

        sqlite3_finalize(stmt);
        sqlite3_close(db);

        if (result != SQLITE_DONE)
            return crow::response(500, "Failed to delete bin");

        if (changes == 0)
            return crow::response(404, "Bin not found");

        crow::response res(200, "Bin deleted successfully!");
        res.add_header("Access-Control-Allow-Origin", "*");

        return res;
    });
CROW_ROUTE(app, "/optimize-route")
.methods(crow::HTTPMethod::POST)
([&graph](const crow::request& req) {

    auto data = crow::json::load(req.body);
    cout << "Received request body: " << req.body << endl;

    crow::response res;
    res.add_header("Access-Control-Allow-Origin", "*");

    if (!data || !data.has("destinations")) {
        res.code = 400;
        res.body = "Missing destinations";
        return res;
    }

    vector<int> destinations;

    for (int i = 0; i < data["destinations"].size(); i++) {

        string destination = data["destinations"][i].s();

        int destinationIndex = -1;

        for (int j = 0; j < 8; j++) {
    if (locations[j] == destination) {
        destinationIndex = j;
        break;
    }
}

        if (destinationIndex == -1 || destinationIndex == 0) {
            res.code = 400;
            res.body = "Invalid destination";
            return res;
        }

        destinations.push_back(destinationIndex);
    }

    if (destinations.empty()) {
        res.code = 400;
        res.body = "Select at least one destination";
        return res;
    }

    sort(destinations.begin(), destinations.end());

    vector<int> bestPath;
    int bestDistance = INF;

    do {

        int totalDistance = 0;
        vector<int> completePath;
        int currentLocation = 0;

        for (int destination : destinations) {

            vector<int> segment;
            int segmentDistance;

            dijkstra(
                currentLocation,
                destination,
                graph,
                segment,
                segmentDistance
            );

            totalDistance += segmentDistance;

            for (int i = 0; i < segment.size(); i++) {

                if (!completePath.empty() && i == 0)
                    continue;

                completePath.push_back(segment[i]);
            }

            currentLocation = destination;
        }

        if (totalDistance < bestDistance) {
            bestDistance = totalDistance;
            bestPath = completePath;
        }

    } while (next_permutation(
        destinations.begin(),
        destinations.end()
    ));

    crow::json::wvalue result;

    result["distance"] = bestDistance;

    crow::json::wvalue::list route;

    for (int node : bestPath) {
        route.push_back(locations[node]);
    }

    result["route"] = std::move(route);

    res.code = 200;
    res.set_header("Content-Type", "application/json");
    res.body = result.dump();

    return res;
});
    app.port(18080).multithreaded().run();

    return 0;
}
