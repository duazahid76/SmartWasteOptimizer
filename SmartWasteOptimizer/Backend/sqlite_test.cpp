
#include <iostream>
#include <sqlite3.h>

using namespace std;

int main()
{
    sqlite3* db;

    int result = sqlite3_open("Database/waste.db", &db);

    if (result != SQLITE_OK)
    {
        cout << "Database connection failed!" << endl;
        return 1;
    }

    const char* sql = "SELECT id, location, fill FROM bins;";

    sqlite3_stmt* stmt;

    result = sqlite3_prepare_v2(db, sql, -1, &stmt, nullptr);

    if (result != SQLITE_OK)
    {
        cout << "Could not read bins!" << endl;
        sqlite3_close(db);
        return 1;
    }

    cout << "Previously registered bins:\n\n";

    bool found = false;

    while (sqlite3_step(stmt) == SQLITE_ROW)
    {
        found = true;

        cout << "ID: "
             << sqlite3_column_text(stmt, 0) << endl;

        cout << "Location: "
             << sqlite3_column_text(stmt, 1) << endl;

        cout << "Fill: "
             << sqlite3_column_int(stmt, 2) << "%" << endl;

        cout << "-------------------" << endl;
    }

    if (!found)
    {
        cout << "No bins found in database!" << endl;
    }

    sqlite3_finalize(stmt);
    sqlite3_close(db);

    return 0;
}
