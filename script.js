const form = document.querySelector("#extractor-form");
const urlInput = document.querySelector("#post-url");
const error = document.querySelector("#error");
const result = document.querySelector("#result");
const postedDate = document.querySelector("#posted-date");
const postedTime = document.querySelector("#posted-time");
const activityId = document.querySelector("#activity-id");
const unixMs = document.querySelector("#unix-ms");

function getActivityId(url) {
  const matches = url.match(/\d{15,25}/g) || [];
  if (matches.length === 0) {
    throw new Error("No LinkedIn activity ID was found in this URL.");
  }

  return matches.reduce((longest, current) => (
    current.length > longest.length ? current : longest
  ), "");
}

function activityIdToTimestamp(id) {
  const activity = BigInt(id);
  const binary = activity.toString(2);

  if (binary.length < 41) {
    throw new Error("The activity ID is too short to contain a LinkedIn timestamp.");
  }

  const timestamp = BigInt(`0b${binary.slice(0, 41)}`);

  if (timestamp <= 0n || timestamp > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("The timestamp in this activity ID is not valid.");
  }

  return Number(timestamp);
}

function formatDate(milliseconds) {
  const date = new Date(milliseconds);

  if (Number.isNaN(date.getTime())) {
    throw new Error("The decoded timestamp could not be converted to a date.");
  }

  return {
    date: new Intl.DateTimeFormat(undefined, {
      dateStyle: "full",
    }).format(date),
    time: new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "long",
    }).format(date),
  };
}

function extract(url) {
  const id = getActivityId(url);
  const milliseconds = activityIdToTimestamp(id);
  const formatted = formatDate(milliseconds);

  return {
    id,
    milliseconds,
    ...formatted,
  };
}

function render() {
  try {
    const extracted = extract(urlInput.value.trim());

    error.textContent = "";
    postedDate.textContent = extracted.date;
    postedTime.textContent = extracted.time;
    activityId.textContent = extracted.id;
    unixMs.textContent = extracted.milliseconds.toString();
    result.hidden = false;
  } catch (err) {
    error.textContent = err.message;
    result.hidden = true;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  render();
});

render();
