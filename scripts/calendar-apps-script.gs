// Klovers: adds a private student's weekly classes to Re's Google Calendar, with
// a Meet link, the moment her payment is confirmed. Deployed as a web app from
// Re's account. It holds no password: a request only carries a one-time code,
// and the class details come from the Klovers server for that code.
var JOB_URL = 'https://ewtdgpbybkceokfohhyg.supabase.co/functions/v1/calendar-job';
var ZONE = 'Asia/Kuala_Lumpur';
var DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

function doPost(e) {
  var nonce = String(JSON.parse(e.postData.contents).nonce || '');
  if (!/^[0-9a-f-]{36}$/.test(nonce)) return out({ error: 'bad request' });
  var res = UrlFetchApp.fetch(JOB_URL, {
    method: 'post', contentType: 'application/json',
    payload: JSON.stringify({ nonce: nonce }), muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) return out({ error: 'unknown job' });
  var job = JSON.parse(res.getContentText());
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var url = job.meeting_url || null;
    var added = 0;
    job.classes.forEach(function (c) {
      var marker = 'klovers-class:' + c.id;
      var found = Calendar.Events.list('primary', { q: marker, maxResults: 1 }).items;
      if (found && found.length) { url = url || found[0].hangoutLink || null; return; }
      var event = makeEvent(job, c, marker, url);
      var made = Calendar.Events.insert(event, 'primary', { conferenceDataVersion: 1, sendUpdates: 'none' });
      url = url || made.hangoutLink || null;
      added++;
    });
    return out({ meeting_url: url, added: added });
  } finally {
    lock.releaseLock();
  }
}

function makeEvent(job, c, marker, url) {
  var date = new Date(c.effective_from + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + ((c.weekday - date.getUTCDay() + 7) % 7));
  var start = date.toISOString().slice(0, 10) + 'T' + c.start_time.slice(0, 5) + ':00';
  var end = new Date(new Date(start + 'Z').getTime() + c.duration_minutes * 60000).toISOString().slice(0, 19);
  var event = {
    summary: job.title,
    description: marker,
    start: { dateTime: start, timeZone: ZONE },
    end: { dateTime: end, timeZone: ZONE },
    recurrence: ['RRULE:FREQ=WEEKLY;BYDAY=' + DAYS[c.weekday] + ';UNTIL=' + c.effective_to.replace(/-/g, '') + 'T155959Z']
  };
  if (url) event.location = url;
  else event.conferenceData = { createRequest: { requestId: c.id, conferenceSolutionKey: { type: 'hangoutsMeet' } } };
  return event;
}

function out(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor to give the script its permissions.
function setup() {
  Calendar.Events.list('primary', { maxResults: 1 });
  UrlFetchApp.fetch(JOB_URL, { muteHttpExceptions: true });
}
