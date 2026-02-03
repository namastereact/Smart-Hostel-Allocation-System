// In-memory room store
/**
 * room shape:
 * {
 *   roomNo: string,
 *   capacity: number,
 *   availableCapacity: number,
 *   hasAC: boolean,
 *   hasAttachedWashroom: boolean
 * }
 */
const rooms = [];

// DOM helpers
const $ = (id) => document.getElementById(id);

const addRoomForm = $("addRoomForm");
const addRoomMessage = $("addRoomMessage");
const roomsTableBody = $("roomsTableBody");
const roomCountBadge = $("roomCount");

// Stats elements
const totalRoomsStat = $("totalRoomsStat");
const totalBedsStat = $("totalBedsStat");
const occupiedBedsStat = $("occupiedBedsStat");
const freeBedsStat = $("freeBedsStat");

const allocateForm = $("allocateForm");
const searchOnlyBtn = $("searchOnlyBtn");
const outputContent = $("outputContent");

function renderStats() {
  const totalRooms = rooms.length;
  let totalBeds = 0;
  let freeBeds = 0;

  rooms.forEach((room) => {
    totalBeds += room.capacity;
    freeBeds += room.availableCapacity;
  });

  const occupiedBeds = totalBeds - freeBeds;

  if (totalRoomsStat) totalRoomsStat.textContent = totalRooms;
  if (totalBedsStat) totalBedsStat.textContent = totalBeds;
  if (occupiedBedsStat) occupiedBedsStat.textContent = occupiedBeds;
  if (freeBedsStat) freeBedsStat.textContent = freeBeds;
}

function renderRoomsTable() {
  roomsTableBody.innerHTML = "";

  if (rooms.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No rooms added yet.";
    cell.style.textAlign = "center";
    cell.style.color = "#9ca3af";
    row.appendChild(cell);
    roomsTableBody.appendChild(row);
  } else {
    rooms.forEach((room) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${room.roomNo}</td>
        <td>${room.capacity}</td>
        <td>
          <span class="pill neutral">
            ${room.availableCapacity} left
          </span>
        </td>
        <td>
          <span class="pill ${room.hasAC ? "yes" : "no"}">
            ${room.hasAC ? "Yes" : "No"}
          </span>
        </td>
        <td>
          <span class="pill ${room.hasAttachedWashroom ? "yes" : "no"}">
            ${room.hasAttachedWashroom ? "Yes" : "No"}
          </span>
        </td>
      `;

      roomsTableBody.appendChild(tr);
    });
  }

  roomCountBadge.textContent = `${rooms.length} room${
    rooms.length === 1 ? "" : "s"
  }`;

  renderStats();
}

function showAddRoomMessage(text, type) {
  addRoomMessage.textContent = text;
  addRoomMessage.className = `message ${type || ""}`;
}

// Add Room handler
addRoomForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const roomNo = addRoomForm.roomNo.value.trim();
  const capacityValue = addRoomForm.capacity.value.trim();
  const hasAC = addRoomForm.hasAC.checked;
  const hasAttachedWashroom = addRoomForm.hasAttachedWashroom.checked;

  if (!roomNo || !capacityValue) {
    showAddRoomMessage("Please fill all required fields.", "error");
    return;
  }

  const capacity = Number(capacityValue);
  if (Number.isNaN(capacity) || capacity <= 0) {
    showAddRoomMessage("Capacity must be a positive number.", "error");
    return;
  }

  const exists = rooms.some(
    (room) => room.roomNo.toLowerCase() === roomNo.toLowerCase()
  );
  if (exists) {
    showAddRoomMessage("Room with this number already exists.", "error");
    return;
  }

  const newRoom = {
    roomNo,
    capacity,
    availableCapacity: capacity,
    hasAC,
    hasAttachedWashroom,
  };

  rooms.push(newRoom);
  renderRoomsTable();
  showAddRoomMessage("Room added successfully.", "success");
  addRoomForm.reset();
});

// Core allocation helper:
// Returns the smallest suitable room (by availableCapacity)
function findBestRoom(students, needsAC, needsWashroom) {
  const matches = rooms.filter((room) => {
    if (room.availableCapacity < students) return false;

    if (needsAC === true && !room.hasAC) return false;
    if (needsAC === false && room.hasAC) return false;

    if (needsWashroom === true && !room.hasAttachedWashroom) return false;
    if (needsWashroom === false && room.hasAttachedWashroom) return false;

    return true;
  });

  if (matches.length === 0) return null;

  // Smallest possible room that satisfies all conditions
  matches.sort((a, b) => a.availableCapacity - b.availableCapacity);
  return matches[0];
}

function parseRequirementSelect(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return null; // "any"
}

function renderSearchResults(students, needsAC, needsWashroom) {
  const requiredACLabel =
    needsAC === null ? "Any" : needsAC ? "Yes" : "No (Non‑AC)";
  const requiredWashroomLabel =
    needsWashroom === null ? "Any" : needsWashroom ? "Yes" : "No";

  const filtered = rooms.filter((room) => {
    if (room.capacity < students) return false;
    if (needsAC === true && !room.hasAC) return false;
    if (needsAC === false && room.hasAC) return false;
    if (needsWashroom === true && !room.hasAttachedWashroom) return false;
    if (needsWashroom === false && room.hasAttachedWashroom) return false;
    return true;
  });

  if (filtered.length === 0) {
    outputContent.innerHTML = `
      <p class="output-highlight">
        No room available that matches the search criteria.
      </p>
      <ul class="output-list">
        <li>Students: <strong>${students}</strong></li>
        <li>AC required: <strong>${requiredACLabel}</strong></li>
        <li>Attached washroom: <strong>${requiredWashroomLabel}</strong></li>
      </ul>
    `;
    return;
  }

  const listItems = filtered
    .map(
      (room) =>
        `<li>Room <strong>${room.roomNo}</strong> &mdash; capacity ${room.capacity}, AC: ${
          room.hasAC ? "Yes" : "No"
        }, attached washroom: ${room.hasAttachedWashroom ? "Yes" : "No"}</li>`
    )
    .join("");

  outputContent.innerHTML = `
    <p class="output-highlight">
      Found ${filtered.length} matching room${
        filtered.length === 1 ? "" : "s"
      } (search only, no allocation yet).
    </p>
    <ul class="output-list">
      ${listItems}
    </ul>
  `;
}

// Allocate Room handler
allocateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const studentsValue = allocateForm.students.value.trim();
  if (!studentsValue) {
    outputContent.innerHTML =
      '<p class="output-highlight" style="color:#f97373">Please enter number of students.</p>';
    return;
  }

  const students = Number(studentsValue);
  if (Number.isNaN(students) || students <= 0) {
    outputContent.innerHTML =
      '<p class="output-highlight" style="color:#f97373">Number of students must be a positive number.</p>';
    return;
  }

  const needsAC = parseRequirementSelect(allocateForm.needsAC.value);
  const needsWashroom = parseRequirementSelect(
    allocateForm.needsWashroom.value
  );

  if (rooms.length === 0) {
    outputContent.innerHTML =
      '<p class="output-highlight">No room available &mdash; please add rooms first.</p>';
    return;
  }

  const bestRoom = findBestRoom(students, needsAC, needsWashroom);

  if (!bestRoom) {
    outputContent.innerHTML =
      '<p class="output-highlight">No room available that satisfies all conditions.</p>';
    return;
  }

  // Perform allocation: reduce availableCapacity
  bestRoom.availableCapacity -= students;
  renderRoomsTable();

  outputContent.innerHTML = `
    <p class="output-highlight">
      Allocated room <strong>${bestRoom.roomNo}</strong> for <strong>${students}</strong> student${
    students === 1 ? "" : "s"
  }.
    </p>
    <ul class="output-list">
      <li>Original capacity: <strong>${bestRoom.capacity}</strong></li>
      <li>Remaining capacity in this room: <strong>${
        bestRoom.availableCapacity
      }</strong></li>
      <li>AC: <strong>${bestRoom.hasAC ? "Yes" : "No"}</strong></li>
      <li>Attached washroom: <strong>${
        bestRoom.hasAttachedWashroom ? "Yes" : "No"
      }</strong></li>
    </ul>
  `;
});

// Search-only handler
searchOnlyBtn.addEventListener("click", () => {
  const studentsValue = allocateForm.students.value.trim();
  if (!studentsValue) {
    outputContent.innerHTML =
      '<p class="output-highlight" style="color:#f97373">Please enter number of students to search.</p>';
    return;
  }

  const students = Number(studentsValue);
  if (Number.isNaN(students) || students <= 0) {
    outputContent.innerHTML =
      '<p class="output-highlight" style="color:#f97373">Number of students must be a positive number.</p>';
    return;
  }

  const needsAC = parseRequirementSelect(allocateForm.needsAC.value);
  const needsWashroom = parseRequirementSelect(
    allocateForm.needsWashroom.value
  );

  if (rooms.length === 0) {
    outputContent.innerHTML =
      '<p class="output-highlight">No room available &mdash; please add rooms first.</p>';
    return;
  }

  renderSearchResults(students, needsAC, needsWashroom);
});

// Initial render
renderRoomsTable();

