const mainContent = document.getElementById("main-content");
const navLinks = document.querySelectorAll(".sidebar nav a");

const pages = {
  dashboard: `
    <header>
        <h1>Smart Waste Dashboard</h1>
        <p>Welcome to WasteWise! Your smart waste collection management system.</p>
    </header>

    <section class="stats">
        <div class="card">
            <h3>Total Bins</h3>
            <p id="dashboard-total-bins">0</p>
        </div>

        <div class="card">
            <h3>Full Bins</h3>
            <p id="dashboard-full-bins">0</p>
        </div>

        <div class="card">
            <h3>Available Trucks</h3>
            <p id="dashboard-available-trucks">0</p>
        </div>

        <div class="card">
            <h3>Pending Collections</h3>
            <p id="dashboard-pending-collections">0</p>
        </div>
    </section>

    <section class="dashboard-map-section">
        <h2>Live Network Overview</h2>
        <p>View the connected road network and waste collection locations.</p>

        <div id="dashboard-network-map"></div>

        <div class="map-legend">
    <span>🗑️ Waste Bin</span>
    <span>🚛 Truck</span>
    <span>🟠 Depot</span>
    <span>🛣️ Road Network</span>
</div>
    </section>
`,

  bins: `
    <header>
        <h1>Waste Bin Management</h1>
        <p>Register and monitor waste bins.</p>
    </header>

    <section class="welcome">
        <h2>Add New Waste Bin</h2>

        <form id="bin-form">
            <input type="text" id="bin-id"
                placeholder="Enter Bin ID" required>

            <input type="text" id="bin-location"
                placeholder="Enter Location" required>

            <input type="number" id="bin-fill"
                placeholder="Fill Level (%)"
                min="0" max="100" required>

            <button type="submit">Add Bin</button>
        </form>
    </section>

    <section class="welcome">
        <h2>Registered Waste Bins</h2>
        <div id="bin-list">
            <p>No bins registered yet.</p>
        </div>
    </section>
`,

  trucks: `
    <header>
        <h1>Truck Management</h1>
        <p>Register and monitor collection trucks.</p>
    </header>

    <section class="welcome">
        <h2>Register New Truck</h2>

        <form id="truck-form">
            <input type="text" id="truck-id"
                placeholder="Truck ID" required>

            <input type="number" id="truck-capacity"
                placeholder="Capacity (kg)" min="1" required>

            <button type="submit">Add Truck</button>
        </form>
    </section>

    <section class="welcome">
        <h2>Registered Trucks</h2>
        <div id="truck-list">
            <p>No trucks registered yet.</p>
        </div>
    </section>
`,

  assignments: `
    <header>
        <h1>Collection Assignments</h1>
        <p>Assign waste bins to collection trucks.</p>
    </header>

    <section class="welcome">
        <h2>Create Assignment</h2>

        <label>Select Truck:</label>
        <select id="assignment-truck">
            <option value="">Choose a truck</option>
        </select>

        <h3 style="margin-top:20px;">Select Bins</h3>
        <div id="assignment-bins">
            <p>Available bins will appear here.</p>
        </div>

        <button onclick="createAssignment()">
            Assign Selected Bins
        </button>

        <p id="assignment-message"></p>
    </section>

    <section class="welcome">
        <h2>Current Assignments</h2>
        <div id="collection-progress" class="collection-progress" style="display: none;">
    <h3>Collection in Progress</h3>

    <p id="progress-status">Preparing collection...</p>

    <div class="progress-bar-container">
        <div id="progress-bar" class="progress-bar"></div>
    </div>

    <p id="progress-percentage">0%</p>
</div>
        <div id="assignment-list">
            <p>No assignments yet.</p>
        </div>
    </section>
`,

  routes: `
    <header>
        <h1>Smart Collection Priority</h1>
        <p>Identify which waste bins need collection first.</p>
    </header>

    <section class="welcome">
        <h2>Collection Priority</h2>
        <p>Bins with higher fill levels will appear first.</p>

        <button onclick="showPriorityBins()">
            Generate Priority List
        </button>
    </section>

    <section class="welcome">
        <h2>Priority List</h2>
        <div id="priority-list">
            <p>Click the button to generate the list.</p>
        </div>
    </section>
    <section class="welcome">
    <h2>Route Optimization</h2>
    <p>Find the shortest route from the depot to your selected destination.</p>

 <p><strong>Select Collection Destinations:</strong></p>

<div id="destination-options">

    <label>
        <input type="checkbox" name="destination" value="Main Street">
        Main Street
    </label>

    <label>
        <input type="checkbox" name="destination" value="City Park">
        City Park
    </label>

    <label>
        <input type="checkbox" name="destination" value="Central Market">
        Central Market
    </label>

    <label>
        <input type="checkbox" name="destination" value="School Road">
        School Road
    </label>

    <label>
        <input type="checkbox" name="destination" value="University Road">
        University Road
    </label>

    <label>
        <input type="checkbox" name="destination" value="Hospital">
        Hospital
    </label>

    <label>
        <input type="checkbox" name="destination" value="Shopping Mall">
        Shopping Mall
    </label>

</div>
    <button onclick="optimizeRoute()">
        Optimize Route
    </button>

    <div id="optimized-route">
        <p>Select a destination to calculate the shortest route.</p>
    </div>
</section>
`,

  history: `
    <header>
        <h1>Collection History</h1>
        <p>Review your completed waste collections.</p>
    </header>

    <section class="welcome">
        <h2>Completed Collections</h2>

        <div id="history-list">
            <p>No completed collections yet.</p>
        </div>
    </section>
`,
  analytics: `
    <header>
        <h1>Analytics</h1>
        <p>Understand waste collection performance.</p>
    </header>

    <section class="welcome">
        <h2>Collection Overview</h2>

        <div id="analytics-summary" class="stats"></div>
    </section>

    <section class="welcome">
        <h2>Waste Collection Trend</h2>
        <p>Waste collected over time (kg).</p>

        <div id="collection-chart"></div>
    </section>
`,
};

function updateDashboardStats() {
  document.getElementById("dashboard-total-bins").textContent = bins.length;

  document.getElementById("dashboard-full-bins").textContent = bins.filter(
    (bin) => bin.fill >= 80,
  ).length;

  document.getElementById("dashboard-available-trucks").textContent =
    trucks.filter((truck) => Number(truck.available) === 1).length;

  document.getElementById("dashboard-pending-collections").textContent =
    assignments.filter((assignment) => assignment.status === "Active").length;
}

mainContent.innerHTML = pages.dashboard;
drawDashboardMap();
navLinks.forEach((link) => {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const page = this.dataset.page;
    console.log("Navigation clicked:", page);

    mainContent.innerHTML = pages[page];
    if (page === "dashboard") {
      updateDashboardStats();
    }
    if (page === "dashboard") {
      console.log("Dashboard opened");

      drawDashboardMap();

      console.log(
        "Dashboard map container:",
        document.getElementById("dashboard-network-map"),
      );
    }

    if (page === "bins") {
      displayBins();
    }
    if (page === "trucks") {
      displayTrucks();
    }
    if (page === "assignments") {
      loadAssignments();
      loadAssignmentsFromBackend();
      loadBinsFromBackend();
      loadTrucksFromBackend();
    }
    if (page === "history") {
      loadHistoryFromBackend();
    }
    if (page === "analytics") {
      loadAnalyticsFromBackend();
    }
    navLinks.forEach((item) => item.classList.remove("active"));
    this.classList.add("active");
  });
});

let bins = [];

document.addEventListener("submit", function (event) {
  if (event.target.id === "bin-form") {
    event.preventDefault();

    const id = document.getElementById("bin-id").value.trim();
    const location = document.getElementById("bin-location").value.trim();
    const fill = Number(document.getElementById("bin-fill").value);

    if (bins.some((bin) => bin.id === id)) {
      alert("This Bin ID already exists!");
      return;
    }

    fetch("http://localhost:18080/bins", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify({ id, location, fill }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not add bin. " + response.status);
        }

        bins.push({ id, location, fill });

        displayBins();
        event.target.reset();

        alert("Bin added successfully!");
      })
      .catch((error) => {
        console.error(error);
        alert(error.message);
      });
  }
});

function displayBins() {
  const binList = document.getElementById("bin-list");
  if (!binList) return;

  if (bins.length === 0) {
    binList.innerHTML = "<p>No bins registered yet.</p>";
    return;
  }

  binList.innerHTML = "";

  bins.forEach((bin, index) => {
    let status;

    if (bin.fill >= 80) {
      status = "Almost Full";
    } else if (bin.fill >= 40) {
      status = "Partially Full";
    } else {
      status = "Empty";
    }

    binList.innerHTML += `
            <div class="bin-item">
                <h3>${bin.id}</h3>
                <p>Location: ${bin.location}</p>
                <p>Fill Level: ${bin.fill}%</p>
                <p>Status: ${status}</p>

                <button onclick="editBin(${index})">Edit</button>
                <button onclick="deleteBin(${index})">Delete</button>
            </div>
        `;
  });
}

function editBin(index) {
  const bin = bins[index];

  const newLocation = prompt("Enter new location:", bin.location);

  if (newLocation === null || newLocation.trim() === "") {
    return;
  }

  const newFill = prompt("Enter new fill level (0-100):", bin.fill);

  if (newFill === null || newFill.trim() === "") {
    return;
  }

  const fill = Number(newFill);

  if (!Number.isInteger(fill) || fill < 0 || fill > 100) {
    alert("Enter a whole number between 0 and 100.");
    return;
  }

  fetch("http://localhost:18080/bins/update", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      id: bin.id,
      location: newLocation.trim(),
      fill: fill,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not update bin.");
      }

      bin.location = newLocation.trim();
      bin.fill = fill;

      displayBins();

      alert("Bin updated successfully!");
    })
    .catch((error) => {
      console.error(error);
      alert(error.message);
    });
}

function deleteBin(index) {
  const confirmed = confirm("Are you sure you want to delete this bin?");

  if (!confirmed) {
    return;
  }

  const bin = bins[index];

  fetch("http://localhost:18080/bins/delete", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      id: bin.id,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Could not delete bin.");
      }

      bins.splice(index, 1);

      displayBins();

      alert("Bin deleted successfully!");
    })
    .catch((error) => {
      console.error(error);
      alert(error.message);
    });
}

function showPriorityBins() {
  const priorityList = document.getElementById("priority-list");

  if (bins.length === 0) {
    priorityList.innerHTML = "<p>No waste bins available.</p>";
    return;
  }

  // Create a copy and sort by fill level (highest first)
  const sortedBins = [...bins].sort((a, b) => b.fill - a.fill);

  priorityList.innerHTML = "";

  sortedBins.forEach((bin, index) => {
    let status;

    if (bin.fill >= 80) {
      status = "Urgent Collection";
    } else if (bin.fill >= 40) {
      status = "Collection Recommended";
    } else {
      status = "Low Priority";
    }

    priorityList.innerHTML += `
            <div class="bin-item">
                <h3>Priority ${index + 1}: ${bin.id}</h3>
                <p>Location: ${bin.location}</p>
                <p>Fill Level: ${bin.fill}%</p>
                <p>Status: ${status}</p>
            </div>
        `;
  });
}

let trucks = [];

document.addEventListener("submit", function (event) {
  if (event.target.id === "truck-form") {
    event.preventDefault();

    const id = document.getElementById("truck-id").value.trim();
    const capacity = Number(document.getElementById("truck-capacity").value);

    if (trucks.some((truck) => truck.id === id)) {
      alert("This Truck ID already exists!");
      return;
    }

    fetch("http://localhost:18080/trucks", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify({
        id: id,
        capacity: capacity,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to save truck. " + response.status);
        }

        return response.text();
      })
      .then((message) => {
        trucks.push({
          id: id,
          capacity: capacity,
          available: true,
        });

        displayTrucks();
        event.target.reset();

        alert("Truck added successfully!");
      })
      .catch((error) => {
        alert(error.message);
      });
  }
});

function displayTrucks() {
  const truckList = document.getElementById("truck-list");
  if (!truckList) return;

  if (trucks.length === 0) {
    truckList.innerHTML = "<p>No trucks registered yet.</p>";
    return;
  }

  truckList.innerHTML = "";

  trucks.forEach((truck) => {
    truckList.innerHTML += `
            <div class="bin-item">
                <h3>${truck.id}</h3>
                <p>Capacity: ${truck.capacity} kg</p>
                <p>Status: ${truck.available ? "Available" : "Busy"}</p>
                <button onclick="editTruck('${truck.id}')">Edit Capacity</button>
                <button onclick="deleteTruck('${truck.id}')">Delete</button>
            </div>
        `;
  });
}

function editTruck(id) {
  const truck = trucks.find((t) => t.id === id);

  if (!truck) return;

  const newCapacity = Number(
    prompt("Enter new truck capacity (kg):", truck.capacity),
  );

  if (!Number.isInteger(newCapacity) || newCapacity <= 0) {
    alert("Please enter a valid positive capacity.");
    return;
  }

  fetch("http://localhost:18080/trucks/update", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      id: id,
      capacity: newCapacity,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to update truck.");
      }

      return response.text();
    })
    .then((message) => {
      truck.capacity = newCapacity;
      displayTrucks();
      alert("Truck capacity updated successfully!");
    })
    .catch((error) => {
      alert(error.message);
    });
}

function deleteTruck(id) {
  const confirmDelete = confirm("Are you sure you want to delete this truck?");

  if (!confirmDelete) return;

  fetch("http://localhost:18080/trucks/delete", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      id: id,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to delete truck.");
      }

      return response.text();
    })
    .then((message) => {
      trucks = trucks.filter((truck) => truck.id !== id);

      displayTrucks();

      alert("Truck deleted successfully!");
    })
    .catch((error) => {
      alert(error.message);
    });
}
function loadTrucksFromBackend() {
  Promise.all([
    fetch("http://localhost:18080/trucks").then((response) => response.json()),
    fetch("http://localhost:18080/assignments").then((response) =>
      response.json(),
    ),
  ])
    .then(([truckData, assignmentData]) => {
      trucks = truckData.map((truck) => {
        const isAssigned = assignmentData.some(
          (assignment) =>
            assignment.truck_id === truck.id && assignment.status === "Active",
        );

        return {
          id: truck.id,
          capacity: truck.capacity,
          available: !isAssigned,
        };
      });
      updateDashboardStats();
      displayTrucks();
    })
    .catch((error) => {
      console.error("Failed to load trucks:", error);
    });
}
let assignments = [];

function loadAssignments() {
  const truckSelect = document.getElementById("assignment-truck");
  const binContainer = document.getElementById("assignment-bins");

  if (!truckSelect || !binContainer) return;

  truckSelect.innerHTML = '<option value="">Choose a truck</option>';

  trucks.forEach((truck) => {
    if (truck.available) {
      truckSelect.innerHTML += `
                <option value="${truck.id}">${truck.id} (${truck.capacity} kg)</option>
            `;
    }
  });

  const assignedBinIds = assignments
    .filter((a) => a.status === "Active")
    .flatMap((a) => {
      const ids = a.binIds || a.bin_ids || [];

      return Array.isArray(ids) ? ids : ids.split(",").map((id) => id.trim());
    });

  const availableBins = bins.filter(
    (bin) => !assignedBinIds.includes(bin.id) && bin.fill >= 40,
  );

  if (availableBins.length === 0) {
    binContainer.innerHTML = "<p>No unassigned bins need collection.</p>";
    return;
  }

  binContainer.innerHTML = availableBins
    .map(
      (bin) => `
        <label class="assignment-option">
            <input type="checkbox" value="${bin.id}">
            ${bin.id} — ${bin.location} (${bin.fill}% full)
        </label>
    `,
    )
    .join("");
}

function createAssignment() {
  const truckId = document.getElementById("assignment-truck").value;
  const message = document.getElementById("assignment-message");

  const selectedBins = Array.from(
    document.querySelectorAll("#assignment-bins input:checked"),
  ).map((input) => input.value);

  if (!truckId) {
    message.textContent = "Please select a truck.";
    return;
  }

  if (selectedBins.length === 0) {
    message.textContent = "Please select at least one bin.";
    return;
  }

  const truck = trucks.find((t) => t.id === truckId);

  if (!truck || !truck.available) {
    message.textContent = "This truck is not available.";
    return;
  }

  const selectedBinData = bins.filter((bin) => selectedBins.includes(bin.id));

  // Estimate waste weight from fill percentage.
  // This is a simplified demonstration.
  const totalLoad = selectedBinData.reduce(
    (total, bin) => total + bin.fill * 2,
    0,
  );

  if (totalLoad > truck.capacity) {
    message.textContent = `Capacity exceeded! Estimated load: ${totalLoad} kg.`;
    return;
  }

  fetch("http://localhost:18080/assignments", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      truck_id: truck.id,
      bin_ids: selectedBins.join(","),
      total_load: totalLoad,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to save assignment");
      }

      return response.text();
    })
    .then((data) => {
      assignments.push({
        truckId: truck.id,
        binIds: selectedBins,
        totalLoad: totalLoad,
      });

      truck.available = false;

      displayAssignments();

      alert("Assignment created successfully!");
    })
    .catch((error) => {
      console.error(error);
      alert("Could not save assignment!");
    });

  truck.available = false;

  displayAssignments();
  loadAssignments();

  message.textContent = "Assignment created successfully!";
}

function displayAssignments() {
  const list = document.getElementById("assignment-list");

  if (!list) return;

  // Show only active assignments
  const activeAssignments = assignments.filter(
    (assignment) => assignment.status === "Active",
  );

  if (activeAssignments.length === 0) {
    list.innerHTML = "<p>No active assignments.</p>";
    return;
  }

  list.innerHTML = activeAssignments
    .map(
      (assignment) => `
        <div class="bin-item">
            <h3>${assignment.truckId}</h3>

            <p>Assigned bins: ${assignment.binIds.join(", ")}</p>

            <p>Estimated load: ${assignment.totalLoad} kg</p>

            <p>Status: <strong>${assignment.status}</strong></p>

            <button onclick="startCollection(${assignment.id})">
    Start Collection
</button>
        </div>
    `,
    )
    .join("");
}

function loadBinsFromBackend() {
  fetch("http://localhost:18080/bins")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load bins");
      }

      return response.json();
    })
    .then((data) => {
      bins = data;
      updateDashboardStats();

      console.log("Bins loaded from C++:", bins);

      displayBins();

      if (typeof displayDashboard === "function") {
        displayDashboard();
      }
    })
    .catch((error) => {
      console.error("Backend connection failed:", error);
    });
}

loadBinsFromBackend();
loadTrucksFromBackend();
function loadAssignmentsFromBackend() {
  fetch("http://localhost:18080/assignments")
    .then((response) => response.json())
    .then((data) => {
      assignments = data.map((item) => ({
        id: item.id,
        truckId: item.truck_id,
        binIds: item.bin_ids.split(","),
        totalLoad: item.total_load,
        status: item.status,
        completedAt: item.completed_at,
      }));
      updateDashboardStats();

      console.log("Assignments loaded from C++:", assignments);
      if (document.getElementById("assignment-list")) {
        displayAssignments();
      }
    })
    .catch((error) => {
      console.error("Failed to load assignments:", error);
    });
}

function loadHistoryFromBackend() {
  fetch("http://localhost:18080/assignments")
    .then((response) => response.json())
    .then((data) => {
      const completedAssignments = data.filter(
        (assignment) => assignment.status === "Completed",
      );

      const totalCollections = completedAssignments.length;
      // Group collected waste by completion date
      const dailyWaste = {};

      completedAssignments.forEach((assignment) => {
        if (!assignment.completed_at) return;

        const date = assignment.completed_at.split(" ")[0];

        if (!dailyWaste[date]) {
          dailyWaste[date] = 0;
        }

        dailyWaste[date] += assignment.total_load;
      });
      const totalWaste = completedAssignments.reduce(
        (sum, assignment) => sum + assignment.total_load,
        0,
      );

      const today = new Date().toDateString();

      const collectionsToday = completedAssignments.filter((assignment) => {
        if (!assignment.completed_at) return false;

        const completedDate = new Date(
          assignment.completed_at.replace(" ", "T"),
        );

        return completedDate.toDateString() === today;
      }).length;

      const summary = document.getElementById("history-summary");

      if (summary) {
        summary.innerHTML = `
        <div class="card">
            <h3>Total Collections</h3>
            <p>${totalCollections}</p>
        </div>

        <div class="card">
            <h3>Total Waste Collected</h3>
            <p>${totalWaste} kg</p>
        </div>

        <div class="card">
            <h3>Collections Today</h3>
            <p>${collectionsToday}</p>
        </div>
    `;
      }
      // Display waste collection chart
      const chart = document.getElementById("collection-chart");

      if (chart) {
        const dates = Object.keys(dailyWaste).sort();

        if (dates.length === 0) {
          chart.innerHTML = "<p>No collection data available yet.</p>";
        } else {
          const maxWaste = Math.max(...dates.map((date) => dailyWaste[date]));

          chart.innerHTML = dates
            .map((date) => {
              const percentage = (dailyWaste[date] / maxWaste) * 100;

              return `
                <div class="chart-item">
                    <p>${date} — ${dailyWaste[date]} kg</p>

                    <div class="chart-bar-background">
                        <div class="chart-bar" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
            })
            .join("");
        }
      }

      const historyList = document.getElementById("history-list");

      if (!historyList) return;

      if (completedAssignments.length === 0) {
        historyList.innerHTML = "<p>No completed collections yet.</p>";
        return;
      }

      historyList.innerHTML = completedAssignments
        .map(
          (assignment) => `
                <div class="bin-item">
                    <h3>Assignment #${assignment.id}</h3>

                    <p>Truck: ${assignment.truck_id}</p>

                    <p>Collected bins: ${assignment.bin_ids}</p>

                    <p>Total load: ${assignment.total_load} kg</p>

                    <p>Completed on: ${
                      assignment.completed_at || "Timestamp unavailable"
                    }</p>
                </div>
            `,
        )
        .join("");
    })
    .catch((error) => {
      console.error("Failed to load collection history:", error);
    });
}

function loadAnalyticsFromBackend() {
  fetch("http://localhost:18080/assignments")
    .then((response) => response.json())
    .then((data) => {
      const completedAssignments = data.filter(
        (assignment) => assignment.status === "Completed",
      );

      const totalCollections = completedAssignments.length;

      const totalWaste = completedAssignments.reduce(
        (sum, assignment) => sum + assignment.total_load,
        0,
      );

      const today = new Date().toDateString();

      const collectionsToday = completedAssignments.filter((assignment) => {
        if (!assignment.completed_at) return false;

        const completedDate = new Date(
          assignment.completed_at.replace(" ", "T"),
        );

        return completedDate.toDateString() === today;
      }).length;

      // Display summary cards
      const summary = document.getElementById("analytics-summary");

      if (summary) {
        summary.innerHTML = `
                    <div class="card">
                        <h3>Total Collections</h3>
                        <p>${totalCollections}</p>
                    </div>

                    <div class="card">
                        <h3>Total Waste Collected</h3>
                        <p>${totalWaste} kg</p>
                    </div>

                    <div class="card">
                        <h3>Collections Today</h3>
                        <p>${collectionsToday}</p>
                    </div>
                `;
      }

      // Calculate daily waste
      const dailyWaste = {};

      completedAssignments.forEach((assignment) => {
        if (!assignment.completed_at) return;

        const date = assignment.completed_at.split(" ")[0];

        if (!dailyWaste[date]) {
          dailyWaste[date] = 0;
        }

        dailyWaste[date] += assignment.total_load;
      });

      // Display chart
      const chart = document.getElementById("collection-chart");

      if (chart) {
        const dates = Object.keys(dailyWaste).sort();

        if (dates.length === 0) {
          chart.innerHTML = "<p>No collection data available yet.</p>";
        } else {
          const maxWaste = Math.max(...dates.map((date) => dailyWaste[date]));

          chart.innerHTML = dates
            .map((date) => {
              const percentage = (dailyWaste[date] / maxWaste) * 100;

              return `
                            <div class="chart-item">
                                <p>${date} — ${dailyWaste[date]} kg</p>

                                <div class="chart-bar-background">
                                    <div class="chart-bar"
                                         style="width: ${percentage}%">
                                    </div>
                                </div>
                            </div>
                        `;
            })
            .join("");
        }
      }
    })
    .catch((error) => {
      console.error("Failed to load analytics:", error);
    });
}

loadAssignmentsFromBackend();
function completeAssignment(id) {
  fetch("http://localhost:18080/assignments/complete", {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: JSON.stringify({
      id: id,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to complete assignment");
      }

      return response.text();
    })
    .then((data) => {
      // Update assignment status
      const assignment = assignments.find((a) => a.id === id);

      if (assignment) {
        assignment.status = "Completed";
      }

      // Make the truck available again
      const truck = trucks.find(
        (t) => assignment && t.id === assignment.truckId,
      );

      if (truck) {
        truck.available = true;
      }

      displayAssignments();

      // Refresh truck list if it is currently displayed
      if (document.getElementById("truck-list")) {
        displayTrucks();
      }

      alert("Collection completed successfully!");
    })
    .catch((error) => {
      console.error(error);
      alert("Could not complete collection!");
    });
}

function optimizeRoute() {
  const routeDisplay = document.getElementById("optimized-route");
  const selectedDestinations = Array.from(
    document.querySelectorAll('input[name="destination"]:checked'),
  ).map((checkbox) => checkbox.value);

  if (selectedDestinations.length === 0) {
    routeDisplay.innerHTML = `
        <p>Please select at least one destination.</p>
    `;
    return;
  }
  routeDisplay.innerHTML = "<p>Finding bins that need collection...</p>";
  let eligibleBins = [];
  Promise.all([
    fetch("http://localhost:18080/bins").then((response) => {
      if (!response.ok) throw new Error("Failed to load bins.");
      return response.json();
    }),

    fetch("http://localhost:18080/assignments").then((response) => {
      if (!response.ok) throw new Error("Failed to load assignments.");
      return response.json();
    }),
  ])
    .then(([binData, assignmentData]) => {
      // Identify bins already assigned to active collections
      const activeBinIds = new Set();

      assignmentData
        .filter((assignment) => assignment.status === "Active")
        .forEach((assignment) => {
          assignment.bin_ids.split(",").forEach((id) => {
            activeBinIds.add(id.trim());
          });
        });

      // Find bins that need collection
      eligibleBins = binData.filter(
        (bin) =>
          bin.fill >= 40 &&
          !activeBinIds.has(bin.id) &&
          selectedDestinations.includes(bin.location),
      );

      // Only locations represented in our current road network
      const supportedLocations = [
        "Main Street",
        "City Park",
        "Central Market",
        "School Road",
        "University Road",
        "Hospital",
        "Shopping Mall",
      ];
      const destinations = [
        ...new Set(
          eligibleBins
            .map((bin) => bin.location)
            .filter((location) => supportedLocations.includes(location)),
        ),
      ];

      if (destinations.length === 0) {
        routeDisplay.innerHTML = `
                <p>No unassigned bins requiring collection
                were found at mapped locations.</p>
            `;
        return;
      }

      routeDisplay.innerHTML = "<p>Calculating optimized route...</p>";

      return fetch("http://localhost:18080/optimize-route", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          destinations: destinations,
        }),
      });
    })
    .then((response) => {
      if (!response) return null;

      if (!response.ok) {
        throw new Error("Route optimization failed.");
      }

      return response.json();
    })
    .then((data) => {
      if (!data) return;
      // Actual locations where bins need collection
      const collectionStops = [
        ...new Set(eligibleBins.map((bin) => bin.location)),
      ];

      // Locations the truck passes through without collecting bins
      const intermediateStops = data.route.filter(
        (location) =>
          location !== "Depot" && !collectionStops.includes(location),
      );
      const binsHTML = eligibleBins
        .map(
          (bin) => `
    <div class="bin-item">
        <h3>${bin.id}</h3>
        <p>Location: ${bin.location}</p>
        <p>Fill Level: ${bin.fill}%</p>
    </div>
`,
        )
        .join("");

      routeDisplay.innerHTML = `
    <h3>Bins Requiring Collection</h3>
    ${binsHTML}

    <h3>Collection Destinations</h3>
    <ul>
        ${collectionStops
          .map(
            (location) => `
            <li>${location}</li>
        `,
          )
          .join("")}
    </ul>

    <h3>Intermediate Locations</h3>
    ${
      intermediateStops.length > 0
        ? `<ul>
            ${intermediateStops
              .map(
                (location) => `
                <li>${location}</li>
            `,
              )
              .join("")}
           </ul>`
        : "<p>No intermediate locations.</p>"
    }

    <h3>Complete Optimized Route</h3>
    <p>${data.route.join(" → ")}</p>

    <h3>Total Distance</h3>
    <p>${data.distance} km</p>
    <h3>Visual Route Map</h3>
<div id="route-map"></div>
`;
      drawRouteMap(data.route, collectionStops);
    })
    .catch((error) => {
      console.error("Route optimization error:", error);
      routeDisplay.innerHTML = `
            <p>Unable to generate the collection route.</p>
        `;
    });
}

function drawRouteMap(route, collectionStops) {
  const map = document.getElementById("route-map");

  const positions = {
    Depot: [80, 220],
    "Main Street": [420, 210],
    "City Park": [260, 100],
    "Central Market": [610, 100],
    "School Road": [260, 350],
    "University Road": [450, 390],
    Hospital: [650, 330],
    "Shopping Mall": [760, 190],
  };

  const roads = [
    ["Depot", "Main Street"],
    ["Depot", "City Park"],
    ["City Park", "Main Street"],
    ["Main Street", "Central Market"],
    ["City Park", "Central Market"],
    ["Main Street", "School Road"],
    ["City Park", "School Road"],
    ["School Road", "University Road"],
    ["University Road", "Hospital"],
    ["Hospital", "Shopping Mall"],
    ["Central Market", "Shopping Mall"],
    ["University Road", "Central Market"],
  ];

  // Identify roads used by the optimized route
  const routeRoads = new Set();

  for (let i = 0; i < route.length - 1; i++) {
    routeRoads.add([route[i], route[i + 1]].sort().join("|"));
  }

  // Draw all roads
  const roadLines = roads
    .map(([from, to]) => {
      const [x1, y1] = positions[from];
      const [x2, y2] = positions[to];

      const key = [from, to].sort().join("|");
      const isSelected = routeRoads.has(key);

      return `
            <line
                x1="${x1}" y1="${y1}"
                x2="${x2}" y2="${y2}"
                stroke="${isSelected ? "#2e8b57" : "#b8c7bd"}"
                stroke-width="${isSelected ? 6 : 3}"
                stroke-linecap="round"
            />
        `;
    })
    .join("");

  // Draw all location markers
  const markers = Object.entries(positions)
    .map(([name, point]) => {
      const [x, y] = point;

      let fill = "#89969c";

      if (name === "Depot") {
        fill = "#2563eb";
      } else if (collectionStops.includes(name)) {
        fill = "#2e8b57";
      } else if (route.includes(name)) {
        fill = "#e59b25";
      }

      return `
            <circle
                cx="${x}" cy="${y}"
                r="11"
                fill="${fill}"
                stroke="white"
                stroke-width="3"
            />
            <text
                x="${x}"
                y="${y + 27}"
                text-anchor="middle"
                font-size="13"
                fill="#26352c"
            >${name}</text>
        `;
    })
    .join("");

  map.innerHTML = `
    <svg
        viewBox="0 0 840 460"
        width="100%"
        role="img"
        aria-label="Schematic road network and optimized collection route"
    >
        ${roadLines}
        ${markers}
    </svg>

    <div class="route-legend">
        <div class="legend-item">
            <span class="legend-dot depot-dot"></span>
            Depot
        </div>

        <div class="legend-item">
            <span class="legend-dot collection-dot"></span>
            Collection Destination
        </div>

        <div class="legend-item">
            <span class="legend-dot intermediate-dot"></span>
            Intermediate Location
        </div>

        <div class="legend-item">
            <span class="legend-dot other-dot"></span>
            Other Location
        </div>
    </div>
`;
}


async function drawDashboardMap() {
    const map = document.getElementById("dashboard-network-map");

    if (!map) return;

    const positions = {
        Depot: [80, 220],
        "Main Street": [420, 210],
        "City Park": [260, 100],
        "Central Market": [610, 100],
        "School Road": [260, 350],
        "University Road": [450, 390],
        Hospital: [650, 330],
        "Shopping Mall": [760, 190],
    };

    const roads = [
        ["Depot", "Main Street"],
        ["Depot", "City Park"],
        ["City Park", "Main Street"],
        ["Main Street", "Central Market"],
        ["City Park", "Central Market"],
        ["Main Street", "School Road"],
        ["City Park", "School Road"],
        ["School Road", "University Road"],
        ["University Road", "Hospital"],
        ["Hospital", "Shopping Mall"],
        ["Central Market", "Shopping Mall"],
        ["University Road", "Central Market"],
    ];

    let bins = [];
    let trucks = [];

    try {
        const [binResponse, truckResponse] = await Promise.all([
            fetch("http://localhost:18080/bins"),
            fetch("http://localhost:18080/trucks")
        ]);

        if (!binResponse.ok || !truckResponse.ok) {
            throw new Error("Could not load network data.");
        }

        bins = await binResponse.json();
        trucks = await truckResponse.json();

    } catch (error) {
        console.error("Dashboard map data loading failed:", error);
    }

    // Background city blocks
    const cityBlocks = `
        <rect width="840" height="460" fill="#e9eef0"/>

        <g fill="#f5f2e8" stroke="#ffffff" stroke-width="3">
            <path d="M0 0 H150 V75 H35 V130 H0 Z"/>
            <path d="M170 0 H300 V65 H185 V115 H170 Z"/>
            <path d="M330 0 H480 V65 H350 V120 H330 Z"/>
            <path d="M510 0 H680 V70 H550 V120 H510 Z"/>
            <path d="M710 0 H840 V125 H770 V85 H710 Z"/>

            <path d="M0 155 H100 V270 H0 Z"/>
            <path d="M120 150 H235 V245 H120 Z"/>
            <path d="M285 135 H390 V245 H285 Z"/>
            <path d="M450 125 H565 V235 H450 Z"/>
            <path d="M600 140 H720 V260 H600 Z"/>

            <path d="M0 300 H110 V460 H0 Z"/>
            <path d="M130 270 H235 V460 H130 Z"/>
            <path d="M290 270 H400 V460 H290 Z"/>
            <path d="M490 275 H600 V460 H490 Z"/>
            <path d="M680 280 H840 V460 H680 Z"/>
        </g>

        <g fill="#c9e5cf">
            <path d="M20 175 H75 V250 H20 Z"/>
            <path d="M185 20 H215 V55 H185 Z"/>
            <path d="M530 150 H580 V205 H530 Z"/>
            <path d="M310 295 H360 V345 H310 Z"/>
            <path d="M710 310 H820 V355 H710 Z"/>
            <path d="M510 380 H565 V445 H510 Z"/>
        </g>

        <g fill="#a9dce9">
            <path d="M100 180 Q130 165 155 190 L165 215 Q135 235 105 215 Z"/>
            <path d="M560 280 Q610 260 650 285 L680 320 Q650 340 615 320 Z"/>
            <path d="M300 390 Q330 375 360 395 L355 420 H305 Z"/>
        </g>

        <!-- Decorative city streets -->
        <g fill="none" stroke="#ffffff" stroke-linecap="round">
            <path d="M0 85 L840 55" stroke-width="9"/>
            <path d="M0 140 L840 115" stroke-width="7"/>
            <path d="M0 265 L840 235" stroke-width="9"/>
            <path d="M0 325 L840 300" stroke-width="7"/>
            <path d="M95 0 L125 460" stroke-width="8"/>
            <path d="M245 0 L270 460" stroke-width="8"/>
            <path d="M410 0 L430 460" stroke-width="9"/>
            <path d="M585 0 L610 460" stroke-width="8"/>
            <path d="M735 0 L700 460" stroke-width="9"/>
        </g>

        <path d="M0 0 L840 0 L840 460 L0 460 Z"
            fill="none" stroke="#dce4e6" stroke-width="2"/>
    `;

    // Draw the actual project road network
    const roadLines = roads.map(([from, to]) => {
        const [x1, y1] = positions[from];
        const [x2, y2] = positions[to];

        return `
            <line
                x1="${x1}" y1="${y1}"
                x2="${x2}" y2="${y2}"
                stroke="#ffffff"
                stroke-width="12"
                stroke-linecap="round"
            />
            <line
                x1="${x1}" y1="${y1}"
                x2="${x2}" y2="${y2}"
                stroke="#83a99a"
                stroke-width="5"
                stroke-linecap="round"
            />
        `;
    }).join("");

    // Location markers
    const markers = Object.entries(positions).map(([name, point]) => {
        const [x, y] = point;
        const isDepot = name === "Depot";

        return `
            <circle
                cx="${x}" cy="${y}"
                r="13"
                fill="${isDepot ? "#e59b25" : "#ffffff"}"
                stroke="${isDepot ? "#ffffff" : "#16834a"}"
                stroke-width="4"
            />

            <circle
                cx="${x}" cy="${y}"
                r="5"
                fill="${isDepot ? "#ffffff" : "#16834a"}"
            />

            <text
                x="${x}"
                y="${y + 30}"
                text-anchor="middle"
                font-size="13"
                font-weight="700"
                fill="#26352c"
                stroke="#ffffff"
                stroke-width="4"
                paint-order="stroke"
            >${name}</text>
        `;
    }).join("");

    // Group bins by location
    const binsByLocation = {};

    bins.forEach(bin => {
        if (positions[bin.location]) {
            binsByLocation[bin.location] =
                (binsByLocation[bin.location] || 0) + 1;
        }
    });

    const binMarkers = Object.entries(binsByLocation).map(([location, count]) => {
        const [x, y] = positions[location];

        return `
            <text x="${x - 19}" y="${y - 17}"
                font-size="23" text-anchor="middle">🗑️</text>

            ${count > 1 ? `
                <text x="${x - 5}" y="${y - 32}"
                    font-size="12" font-weight="bold"
                    fill="#16834a">${count}</text>
            ` : ""}
        `;
    }).join("");

    // Group trucks by location
    const trucksByLocation = {};

    trucks.forEach(truck => {
        if (positions[truck.location]) {
            trucksByLocation[truck.location] =
                (trucksByLocation[truck.location] || 0) + 1;
        }
    });

    const truckMarkers = Object.entries(trucksByLocation).map(([location, count]) => {
        const [x, y] = positions[location];

        return `
            <text x="${x + 23}" y="${y - 15}"
                font-size="25" text-anchor="middle">🚛</text>

            ${count > 1 ? `
                <text x="${x + 40}" y="${y - 30}"
                    font-size="12" font-weight="bold"
                    fill="#2563eb">${count}</text>
            ` : ""}
        `;
    }).join("");

    map.innerHTML = `
        <svg
            viewBox="0 0 840 460"
            width="100%"
            role="img"
            aria-label="Schematic city map showing waste bins, trucks, depot and road network"
        >
            ${cityBlocks}
            ${roadLines}
            ${markers}
            ${binMarkers}
            ${truckMarkers}
        </svg>
    `;

    console.log("Dashboard map rendered successfully.");
}

async function startCollection(id) {
  const assignment = assignments.find((a) => a.id === id);

  if (!assignment || assignment.status !== "Active") {
    progressStatus.textContent = "This assignment is not active.";
    progressPanel.style.display = "block";
    return;
  }

  const progressPanel = document.getElementById("collection-progress");
  const progressStatus = document.getElementById("progress-status");
  const progressBar = document.getElementById("progress-bar");
  const progressPercentage = document.getElementById("progress-percentage");

  if (
    !progressPanel ||
    !progressStatus ||
    !progressBar ||
    !progressPercentage
  ) {
    console.error("Collection progress panel not found.");
    return;
  }

  progressPanel.style.display = "block";

  const binIds = assignment.bin_ids || assignment.binIds || "";

  const assignedBins = Array.isArray(binIds) ? binIds : binIds.split(",");

  const stages = [
    { percent: 15, message: "Preparing collection route..." },
    { percent: 30, message: "Truck is leaving the depot..." },
    ...assignedBins.map((binId, index) => ({
      percent: 40 + Math.round(((index + 1) * 40) / assignedBins.length),
      message: `Collecting waste from ${binId.trim()}...`,
    })),
    { percent: 90, message: "Updating waste records..." },
  ];

  progressBar.style.width = "0%";
  progressPercentage.textContent = "0%";

  for (const stage of stages) {
    progressStatus.textContent = stage.message;
    progressBar.style.width = stage.percent + "%";
    progressPercentage.textContent = stage.percent + "%";

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  try {
    const response = await fetch(
      "http://localhost:18080/assignments/complete",
      {
        method: "POST",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify({ id: id }),
      },
    );

    if (!response.ok) {
      throw new Error("Collection completion failed.");
    }

    progressBar.style.width = "100%";
    progressPercentage.textContent = "100%";
    progressStatus.textContent = "Collection completed successfully!";

    await Promise.all([
      loadAssignmentsFromBackend(),
      loadBinsFromBackend(),
      loadTrucksFromBackend(),
    ]);
  } catch (error) {
    console.error("Collection error:", error);
    progressStatus.textContent = "Collection failed. Please try again.";
  }
}
