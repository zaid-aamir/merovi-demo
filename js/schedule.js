(function () {
  "use strict";

  // The schedule. Edit it here.
  // Times are 24-hour "HH:MM", in order, all within one day. They repeat every day.
  const EVENTS = [
    { title: "Opening", start: "09:00", end: "09:30" },
    { title: "Find a team", start: "09:30", end: "10:00" },
    { title: "Build: morning", start: "10:00", end: "12:30" },
    { title: "Lunch", start: "12:30", end: "13:15" },
    { title: "Build: afternoon", start: "13:15", end: "15:00" },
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

  // Lets the tests load the logic in Node.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      EVENTS,
      parseTime,
      findProblem,
    };
  }
})();
