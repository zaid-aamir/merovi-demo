(function () {
  "use strict";

  // The schedule. Edit it here.
  // Times are 24-hour "HH:MM", in order, all within one day. They repeat every day.
  const EVENTS = [
    { title: "Opening", start: "09:00", end: "09:30" },
    { title: "Find a team", start: "09:30", end: "10:00" },
    { title: "Morning build", start: "10:00", end: "12:30" },
    { title: "Lunch", start: "12:30", end: "13:15" },
    { title: "Afternoon build", start: "13:15", end: "15:00" },
    { title: "Hand in projects", start: "15:00", end: "15:15" },
    { title: "Judging", start: "15:30", end: "16:30" },
    { title: "Results", start: "16:45", end: "17:00" },
  ];

  // "09:30" -> 570 minutes after midnight, or null if it is not a valid time.
  function parseTime(text) {
    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
  }

  // Says what is wrong with a list of events, or returns null if it is fine.
  function findProblem(events) {
    if (events.length === 0) return "The list of events is empty.";

    let previousEnd = 0;
    for (const [index, event] of events.entries()) {
      if (!event.title) return `Event ${index + 1} has no title.`;

      const start = parseTime(event.start);
      const end = parseTime(event.end);
      if (start === null || end === null) {
        return `"${event.title}" needs a start and an end like "09:30".`;
      }
      if (end <= start) return `"${event.title}" must end after it starts.`;
      if (start < previousEnd) {
        return `"${event.title}" starts before the event above it has ended.`;
      }
      previousEnd = end;
    }
    return null;
  }

  function isTimeZone(name) {
    // Some browsers also accept offsets such as "+04:00". Only names work everywhere.
    if (!/^[A-Za-z]/.test(name)) return false;
    try {
      new Intl.DateTimeFormat("en", { timeZone: name });
      return true;
    } catch {
      return false;
    }
  }

  // Reads the zone from an address like "?tz=Asia/Dubai".
  // source is "address", "viewer" (none was given) or "invalid" (viewer's zone used instead).
  function pickTimeZone(search, viewerZone) {
    const asked = (new URLSearchParams(search).get("tz") || "").trim();
    if (!asked) return { timeZone: viewerZone, source: "viewer", asked };

    // A plain "+" in an address is read as a space, which would break Etc/GMT+4.
    const name = asked.replace(/ /g, "+");
    if (isTimeZone(name)) return { timeZone: name, source: "address", asked };
    return { timeZone: viewerZone, source: "invalid", asked };
  }

  function describeZone(zone) {
    if (zone.source === "address") return `Times are in ${zone.timeZone}.`;

    // Some browsers do not give the name of the viewer's zone.
    const own = zone.timeZone ? `your own time zone (${zone.timeZone})` : "your own time zone";
    if (zone.source === "viewer") return `Times are in ${own}.`;
    return `"${zone.asked}" is not a known time zone, so times are in ${own}. ` +
      "Set one in the address like this: ?tz=Asia/Dubai";
  }

  // Minutes after midnight in the given zone at the moment `now` (a Date).
  function minutesInZone(now, timeZone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // midnight is hour 0, not 24
    }).formatToParts(now);
    const read = (type) => Number(parts.find((part) => part.type === type).value);
    return read("hour") * 60 + read("minute");
  }

  // Works out what is on at the moment `now` (a Date). An event includes its start but not its end.
  // state is "before", "during", "gap" or "after". current and next are indexes, or -1 for none.
  function getStatus(events, now, timeZone) {
    const minute = minutesInZone(now, timeZone);
    const current = events.findIndex(
      (event) => parseTime(event.start) <= minute && minute < parseTime(event.end)
    );
    const next = events.findIndex((event) => parseTime(event.start) > minute);

    let state = "gap";
    if (current !== -1) state = "during";
    else if (next === -1) state = "after";
    else if (next === 0) state = "before";
    return { state, current, next };
  }

  function describeStatus(events, status) {
    const current = events[status.current];
    const next = events[status.next];
    switch (status.state) {
      case "before":
        return `Not started yet. Next: ${next.title} at ${next.start}.`;
      case "during":
        return `Now: ${current.title}, until ${current.end}. ` +
          (next ? `Next: ${next.title} at ${next.start}.` : "This is the last event today.");
      case "gap":
        return `Nothing is on right now. Next: ${next.title} at ${next.start}.`;
      default:
        return "That was the last event today.";
    }
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function createTime(text) {
    const element = document.createElement("time");
    element.dateTime = text;
    element.textContent = text;
    return element;
  }

  // Adds one list item per event and returns the parts that change later.
  function buildList(list, events) {
    return events.map((event) => {
      const item = createElement("li", "schedule-item");
      const times = createElement("span", "schedule-times");
      times.append(createTime(event.start), " \u2013 ", createTime(event.end));
      const tag = createElement("span", "schedule-tag");
      tag.hidden = true;
      item.append(times, createElement("span", "schedule-title", event.title), tag);
      list.append(item);
      return { item, tag };
    });
  }

  function markRows(rows, status) {
    rows.forEach(({ item, tag }, index) => {
      const isNow = index === status.current;
      const isNext = index === status.next;
      item.classList.toggle("schedule-item-now", isNow);
      item.classList.toggle("schedule-item-next", isNext);
      if (isNow) item.setAttribute("aria-current", "time");
      else item.removeAttribute("aria-current");
      tag.textContent = isNow ? "Now" : isNext ? "Next" : "";
      tag.hidden = !isNow && !isNext;
    });
  }

  function start() {
    const section = document.getElementById("schedule");
    if (!section) return;
    const summary = section.querySelector(".schedule-summary");

    const problem = findProblem(EVENTS);
    if (problem) {
      summary.textContent = `The schedule cannot be shown. ${problem}`;
      return;
    }

    const viewerZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zone = pickTimeZone(window.location.search, viewerZone);
    section.querySelector(".schedule-zone").textContent = describeZone(zone);
    const rows = buildList(section.querySelector(".schedule-list"), EVENTS);
    const announcer = section.querySelector(".schedule-announcer");
    let shown = null;

    function refresh() {
      const status = getStatus(EVENTS, new Date(), zone.timeZone);
      if (shown && shown.current === status.current && shown.next === status.next) return;

      markRows(rows, status);
      const text = describeStatus(EVENTS, status);
      summary.textContent = text;
      // Screen readers hear about a change, but not the first status when the page loads.
      if (shown) announcer.textContent = text;
      shown = status;
    }

    refresh();
    // Checking every second keeps up with minute changes, and with the clock after a laptop sleeps.
    setInterval(refresh, 1000);
    // Browsers slow timers down in hidden tabs, so catch up at once when this one is shown again.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
  }

  // Lets the tests load the logic in Node.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      EVENTS,
      parseTime,
      findProblem,
      pickTimeZone,
      describeZone,
      minutesInZone,
      getStatus,
      describeStatus,
    };
  }

  if (typeof document !== "undefined") start();
})();
