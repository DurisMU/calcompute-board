/**
 * One-off repair for the handoff doc:
 * - removes the stray caption/URL paragraph left by a failed image insert
 * - restores em/en dashes that were double-encoded by the GitHub API transfer
 * - centres the pop-up image and its caption
 *
 * Pure ASCII source (dashes are \u escapes) so it survives base64 transfer.
 */
function repairHandoff() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];
  var EM = '\u2014';
  var EN = '\u2013';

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
  function setPara(prefix, text) {
    var r = body.findText(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!r) { log.push('missing: ' + prefix); return; }
    var p = paraOf(r);
    if (!p) { log.push('no para: ' + prefix); return; }
    p.setText(text);
    linkify(p, text);
    log.push('fixed: ' + prefix.slice(0, 32));
  }

  var stray = body.findText('raw.githubusercontent.com/DurisMU/calcompute-access-demo/main/out-light-popup.png');
  if (stray) {
    body.removeChild(paraOf(stray));
    log.push('removed stray paragraph');
  }

  setPara('potential-user directory',
    'Access the resource ' + EM + ' potential-user directory: https://docs.google.com/spreadsheets/d/1kUopNd6rsNeqtvCIJw06wipsHZczDl7k/edit');

  setPara('popup only (Miro embed',
    'Live prototype ' + EM + ' popup only (Miro embed): https://durismu.github.io/calcompute-access-demo/popup.html');

  setPara('The directory helps a user find an existing',
    'The directory helps a user find an existing program; it does not help the user who finds nothing. The pop-up is the entry point for that user. It appears over the directory after five seconds ' + EM + ' and from a persistent Can not find a resource button ' + EM + ' asks whether the user could not find a fit, and routes them to a two-minute survey. The survey captures the four barriers identified in our research (resource access, technical capacity, complete information and public benefit) and returns a preliminary band, so unmet need is recorded in a comparable form instead of disappearing.');

  setPara('In the current prototype the survey has five context',
    'In the current prototype the survey has five context questions and twelve scored items on a 0' + EN + '5 scale. The result page shows the four dimension scores, a preliminary band (Priority review 32' + EN + '45; Eligible with support 18' + EN + '31; Signpost 0' + EN + '17), a support flag when the technical-support score is 9 or higher, and an Equity Access Matrix that plots need against public benefit with support need as bubble size. Respondents can leave an email or phone number and are told the team will follow up within one hour. The result is explicitly preliminary and not an eligibility decision.');

  setPara('The prototype was derived from the four equity',
    'The prototype was derived from the four equity problems that recurred across seven interviews and the consortium conversation: unequal access to compute, uneven technical capacity, low awareness of available resources, and a weak relationship between institutional prestige and public value. The dimensions and the 0' + EN + '5 items come from the eligibility matrix; the pop-up copy was written to be plain-language and non-judgemental; the visual design follows the CalCompute palette. It is a static HTML and JavaScript prototype over the public California Compute Directory (114 program records, search and three filter groups), with a form-style survey and a result page; no CalCompute system is connected.');

  for (var i = 0; i < body.getNumChildren(); i++) {
    var el = body.getChild(i);
    if (el.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var p = el.asParagraph();
    if (p.findElement(DocumentApp.ElementType.INLINE_IMAGE)) {
      p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      log.push('centred image');
    }
    if (p.getText().indexOf('The pop-up over the California Compute Directory') === 0) {
      p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      log.push('centred caption');
    }
  }

  Logger.log(log.join('\n'));
  return log.join('\n');
}
