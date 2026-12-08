/**
 * One-off: fill the three complementary-tool sections of the
 * "Final Project Handoff" document.
 *
 * Run fillHandoff() from the Apps Script editor once.
 * It replaces the placeholder paragraphs and inserts the dataset table
 * and the pop-up screenshot. Safe to re-run: placeholders disappear
 * after the first run, so a second run only logs MISSING.
 */
function fillHandoff() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];

  function literal(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  function findText(match) {
    return body.findText(literal(match));
  }

  function paraOf(range) {
    var el = range.getElement();
    while (el && el.getType() !== DocumentApp.ElementType.PARAGRAPH) el = el.getParent();
    return el;
  }
  function linkify(p, text) {
    var t = p.editAsText();
    var re = /https?:\/\/[^\s)]+/g;
    var m;
    while ((m = re.exec(text)) !== null) {
      try { t.setLinkUrl(m.index, m.index + m[0].length - 1, m[0]); } catch (e) {}
    }
  }
  function replaceBlock(match, lines) {
    var r = findText(match);
    if (!r) { log.push('MISSING: ' + match); return; }
    var p = paraOf(r);
    if (!p) { log.push('NO PARA: ' + match); return; }
    p.setText(lines[0]);
    linkify(p, lines[0]);
    var idx = body.getChildIndex(p);
    for (var i = 1; i < lines.length; i++) {
      var np = body.insertParagraph(idx + i, lines[i]);
      try { np.setAttributes(p.getAttributes()); } catch (e) {}
      linkify(np, lines[i]);
    }
    log.push('OK: ' + match.slice(0, 28));
  }
  function insertAfter(match, lines) {
    var r = findText(match);
    if (!r) { log.push('MISSING: ' + match); return; }
    var p = paraOf(r);
    var idx = body.getChildIndex(p);
    for (var i = 0; i < lines.length; i++) {
      var np = body.insertParagraph(idx + 1 + i, lines[i]);
      linkify(np, lines[i]);
      log.push('OK+: ' + match.slice(0, 28));
    }
  }
  function replaceTable(match, rows) {
    var r = findText(match);
    if (!r) { log.push('MISSING: ' + match); return; }
    var p = paraOf(r);
    var idx = body.getChildIndex(p);
    body.removeChild(p);
    var table = body.insertTable(idx, rows);
    var hdr = table.getRow(0);
    for (var c = 0; c < hdr.getNumCells(); c++) {
      var cell = hdr.getCell(c);
      cell.setBackgroundColor('#002033');
      cell.editAsText().setBold(true).setForegroundColor('#ffffff');
    }
    log.push('TABLE: ' + match.slice(0, 24));
  }
  function replaceImage(match, url, caption) {
    var r = findText(match);
    if (!r) { log.push('MISSING: ' + match); return; }
    var p = paraOf(r);
    var idx = body.getChildIndex(p);
    body.removeChild(p);
    try {
      var blob = UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getBlob();
      var img = body.insertImage(idx, blob);
      img.setWidth(480);
      img.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      log.push('IMAGE bytes: ' + blob.getBytes().length);
    } catch (e) {
      var t = body.insertParagraph(idx, caption + ' ' + url);
      linkify(t, t.getText());
      log.push('IMG FAIL: ' + e);
    }
    var cap = body.insertParagraph(idx + 1, caption);
    cap.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    cap.editAsText().setItalic(true).setFontSize(9).setForegroundColor('#6d6257');
  }

  var URL_REVIEW = 'https://docs.google.com/spreadsheets/d/10HaZtrq6t1HiLgIgUgdfJ002cap8WjqX/edit';
  var URL_DIR = 'https://docs.google.com/spreadsheets/d/1kUopNd6rsNeqtvCIJw06wipsHZczDl7k/edit';
  var URL_TRACKER = 'https://docs.google.com/spreadsheets/d/1BoxpCBLDZLlVNipV1rTCTrV0xk9Yrfgl/edit';
  var URL_POPUP = 'https://durismu.github.io/calcompute-access-demo/popup.html';
  var URL_DEMO = 'https://durismu.github.io/calcompute-access-demo/';
  var URL_SURVEY = 'https://durismu.github.io/calcompute-access-demo/survey/';
  var URL_RESULT = 'https://durismu.github.io/calcompute-access-demo/survey/?demo=support';
  var URL_REPO = 'https://github.com/DurisMU/calcompute-access-demo';

  /* ---------- 4.1 survey feedback ---------- */

  if (!findText(URL_REVIEW)) {
    insertAfter('docs.google.com/forms/d/e/1FAIpQLScrypf', [
      'Question review workbook (59 line edits, 10 structural issues, 7 P0 fixes): ' + URL_REVIEW
    ]);
  }

  replaceBlock('Explain the original purpose of the survey', [
    'The CalCompute Landscape Survey is the consortium instrument for mapping who uses or needs public AI compute in California, what they use it for, and where access breaks down. We reviewed the live instrument — five sections, 59 questions — rather than response data, to test whether it would produce evidence the consortium can act on. The review asked three questions of every item: does it measure something the framework needs, can the intended respondent answer it, and will the answers aggregate into a landscape rather than a pile of prose.'
  ]);

  replaceBlock('Describe how the survey was designed', [
    'We worked from the public preview of the form, captured each question verbatim with its page, track and answer type, and recorded the problem, why it matters, and a paste-ready replacement. Items were rated P0 (fix before fielding), P1 (fix this round) or P2 (polish). Alongside the 59 line edits we logged ten structural issues that span questions — branching, duplication, burden, sampling and consent — and distilled seven P0 fixes that together take about two hours.'
  ]);

  replaceBlock('Summarize the main insights and feedback received', [
    'The review found four problems that would affect the data even if every individual question were well written.',
    '• Length and burden: 59 questions, 44 of them (75%) free text. The researcher path is the full 59 because the branch has no exit; the manager path is 38 questions and 25–35 minutes for someone who knows the numbers.',
    '• Duplication and branching: four questions are asked twice in the same session (26/56, 27/54, 28/58, 29/59), and respondents are told they can skip a manager track that they are never routed out of.',
    '• Consent conflict: "keep my answers private" contradicts the confirmation page, which says everything shared goes into the appendix of the Framework Report. This is the one item with legal and reputational exposure.',
    '• No path for respondents without compute: community colleges and teaching-intensive campuses face roughly thirty unanswerable questions and drop out exactly where the consortium most needs evidence.',
    '• No dedupe key: institution is free text, so "UC", "Berkeley" and "UCB" cannot be counted together.',
    '• No time estimate and no save-and-resume: Google Forms only saves progress for signed-in users, so an interrupted 30-minute form is lost.',
    'The seven P0 fixes are consent and publication (20 minutes), a researcher-track exit (15), removal of the four duplicates (15), neutral wording on the shortage question (10), a time estimate and track lengths on page 1 (10), contact consent for follow-up (10), and institution as a dropdown (30). The workbook records each line edit with the current question, the issue, the suggested revision and a paste-ready replacement.'
  ]);

  replaceBlock('Identify any limitations related to participation', [
    'Instrument review only: no response data, no cognitive interviews, and no test of the revised form. Several fixes are policy decisions rather than editorial ones — what consent levels the consortium will offer, what counts as public benefit, and which tracks it will field. Question counts and effort estimates assume the current form and will move when it changes. The review also cannot fix the sampling problem: the instrument still reaches organisations that already have compute, so "no one asked" would be an artefact of who was surveyed.'
  ]);

  replaceBlock('Explain how CalCompute could build upon the survey', [
    'Field the revised instrument with the seven P0 fixes first; consent and the track exit are prerequisites for the rest. Add structured fields so results can be joined to the Explorer user groups and dimensions, and field a short no-access version through community colleges and teaching-intensive campuses. Report results by segment with N rather than as a single total. The review workbook is reusable: each row keeps the current question, the issue and a paste-ready replacement, so a future owner can re-run the review without starting from a blank page.'
  ]);

  /* ---------- 4.2 potential user dataset ---------- */

  replaceBlock('Access the resource: [Insert link]', [
    'Access the resource — potential-user directory: ' + URL_DIR,
    'Companion interview tracker (38 people, four tiers): ' + URL_TRACKER
  ]);

  replaceBlock('Explain how the dataset can support', [
    'CalCompute networks reach the institutions that already know the consortium. The potential-user directory is a starter universe of 331 California public-interest organisations — community colleges, nonprofits, state, county and city agencies, tribal organisations, small social enterprises and independent labs — assembled so outreach can begin beyond those networks. It is a screening and prioritisation tool: not a contact list, not an eligibility decision, and not a substitute for interviews.'
  ]);

  replaceBlock('Describe how potential users were identified', [
    'Records were built from public lists only: the California Community Colleges Chancellor Office college directory, the CSAC county directory, state agency and city websites, tribal directories, and IRS or ProPublica records plus organisation websites for nonprofits. Each organisation was assigned an ID, a type and segment, a region where one could be established, a fit label, an evidence-strength label (explicit, inferred, interview needed or universe only), a source and a checked date. No personal data was collected. The current file records 331 organisations; 20 carry a fit label of A or B for follow-up, while 310 remain universe-only pending verification.'
  ]);

  replaceBlock('Explain the variables, user categories', [
    'Six tabs: README (method and definitions), Directory (331 records by 18 columns), Community Colleges (113), Public Agencies (state, county and city), NGOs and Social Entrepreneurs, Sources and Summary. The Directory columns are ID; name in English and Chinese; type; segment; city; county; region; website; size; AI or data focus; potential CalCompute use; current compute; evidence; evidence strength; fit; notes and next step; source; and checked date. Region is not stated for 96 records, the largest gap; size and current compute are frequently not stated. The table below summarises the universe; the companion interview tracker prioritises 38 consortium leaders and topic experts across four tiers (6, 11, 15 and 6), all currently pending, with a suggested interview focus for each person.'
  ]);

  replaceTable('[Insert screenshot or sample', [
    ['Type', 'Records', 'Share'],
    ['Community college', '113', '34%'],
    ['Nonprofit', '72', '22%'],
    ['County agency', '58', '18%'],
    ['State agency', '43', '13%'],
    ['City agency', '20', '6%'],
    ['Tribal organisation', '20', '6%'],
    ['Other (co-ops, labs, consortia)', '5', '1%'],
    ['Total', '331', '100%']
  ]);

  replaceBlock('Explain how to navigate, filter', [
    'Filter the Directory by fit, type, region and evidence strength, and start with fit A/B. Verify the website and the AI or compute evidence before any contact; many fields are explicitly marked verify. When adding a record, continue the ID series, keep one organisation per row, record the source and the checked date, and update the Summary counts. Do not contact agencies, colleges or nonprofits about CalCompute without team approval. For interviews, work through the companion tracker in tier order and log status; all 38 entries are currently pending.'
  ]);

  replaceBlock('Identify any gaps in coverage', [
    'The universe is deliberately not exhaustive: CSU and UC campuses, K-12 districts, public libraries, frontier labs and large foundations are out of scope. 310 of the 331 records are universe-only, so AI and compute relevance is unverified. Region is missing for 96 records and size or current compute for many more. Fit is a screening label, not a quality or eligibility judgement. The file contains no named contacts or email addresses, and evidence strength ranges from explicit public statements to inference from mission.'
  ]);

  replaceBlock('Highlight how the dataset could inform', [
    'Use fit A/B as the first outreach wave and ask two questions of every organisation: what would you do with compute, and what stopped you. Feed confirmed needs back into the Explorer so its ratings rest on California evidence rather than inference. Extend the universe to CSU, UC and workforce boards, add a status column (not contacted, contacted, interviewed, declined), and link records to the interview tracker. The directory can also seed partnership conversations with compute providers, which are labelled separately as partners.'
  ]);

  /* ---------- 4.3 pop-up ---------- */

  replaceBlock('Access the prototype: [Insert link]', [
    'Live prototype — popup only (Miro embed): ' + URL_POPUP,
    'Full directory: ' + URL_DEMO,
    'Survey: ' + URL_SURVEY,
    'Result preview: ' + URL_RESULT,
    'Source code: ' + URL_REPO
  ]);

  replaceBlock('Introduce the proposed complementary website pop-up', [
    'The directory helps a user find an existing program; it does not help the user who finds nothing. The pop-up is the entry point for that user. It appears over the directory after five seconds — and from a persistent Can not find a resource button — asks whether the user could not find a fit, and routes them to a two-minute survey. The survey captures the four barriers identified in our research (resource access, technical capacity, complete information and public benefit) and returns a preliminary band, so unmet need is recorded in a comparable form instead of disappearing.',
    'In the current prototype the survey has five context questions and twelve scored items on a 0–5 scale. The result page shows the four dimension scores, a preliminary band (Priority review 32–45; Eligible with support 18–31; Signpost 0–17), a support flag when the technical-support score is 9 or higher, and an Equity Access Matrix that plots need against public benefit with support need as bubble size. Respondents can leave an email or phone number and are told the team will follow up within one hour. The result is explicitly preliminary and not an eligibility decision.'
  ]);

  replaceImage('[Insert screenshot of the website pop-up]',
    'https://raw.githubusercontent.com/DurisMU/calcompute-access-demo/main/out-light-popup.png',
    'The pop-up over the California Compute Directory. Take the survey opens the two-minute eligibility survey.');

  replaceBlock('Explain how the prototype was informed', [
    'The prototype was derived from the four equity problems that recurred across seven interviews and the consortium conversation: unequal access to compute, uneven technical capacity, low awareness of available resources, and a weak relationship between institutional prestige and public value. The dimensions and the 0–5 items come from the eligibility matrix; the pop-up copy was written to be plain-language and non-judgemental; the visual design follows the CalCompute palette. It is a static HTML and JavaScript prototype over the public California Compute Directory (114 program records, search and three filter groups), with a form-style survey and a result page; no CalCompute system is connected.'
  ]);

  replaceBlock('Discuss the technical, administrative', [
    'Responses are self-reported and unverified, and the scoring weights and band cut-offs are provisional: they need validation against interviews before they inform any decision. Contact capture raises consent, retention and PII questions that require a privacy review before live use. The prototype has no authentication, anti-abuse controls, CRM or analytics, and it is not integrated with CalCompute. A real deployment would need accessibility and translation review, a clear statement of what the follow-up promise means, and a decision on who owns it. It should not be presented as an official CalCompute service in its current form.'
  ]);

  replaceBlock('Explain how CalCompute could further develop', [
    'Test the pop-up copy and the two-minute length with community college faculty, CSU students, small NGOs and local agencies, and compare the bands with interview evidence. A pilot with one consortium partner would show whether the intake produces usable demand signals. If it does, the pop-up can sit inside the CalCompute directory as a lightweight intake layer, submissions can flow to the consortium CRM, and aggregate results can validate and reweight the Explorer. The same pattern could support a no-wrong-door intake across state programs.'
  ]);

  Logger.log(log.join('\n'));
  return log.join('\n');
}
