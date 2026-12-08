/**
 * Repair after the format pass:
 * - restores the 4.2 Purpose paragraph that a loose text match overwrote
 * - re-applies bold labels and links to the access lines in 4.2 and 4.3
 */
function fixAccessAndPurpose() {
  var DOC_ID = '1cjJ4JSrYMmhQz4D8a_7iYEWxNlExqvnCnwenWL8OC4A';
  var body = DocumentApp.openById(DOC_ID).getBody();
  var log = [];
  var EM = '\u2014';

  var URL_DIR = 'https://docs.google.com/spreadsheets/d/1kUopNd6rsNeqtvCIJw06wipsHZczDl7k/edit';
  var URL_TRACKER = 'https://docs.google.com/spreadsheets/d/1BoxpCBLDZLlVNipV1rTCTrV0xk9Yrfgl/edit';
  var URL_POPUP = 'https://durismu.github.io/calcompute-access-demo/popup.html';
  var URL_DEMO = 'https://durismu.github.io/calcompute-access-demo/';
  var URL_SURVEY = 'https://durismu.github.io/calcompute-access-demo/survey/';
  var URL_RESULT = 'https://durismu.github.io/calcompute-access-demo/survey/?demo=support';
  var URL_REPO = 'https://github.com/DurisMU/calcompute-access-demo';

  var PURPOSE = 'CalCompute networks reach the institutions that already know the consortium. The potential-user directory is a starter universe of 331 California public-interest organisations ' + EM + ' community colleges, nonprofits, state, county and city agencies, tribal organisations, small social enterprises and independent labs ' + EM + ' assembled so outreach can begin beyond those networks. It is a screening and prioritisation tool: not a contact list, not an eligibility decision, and not a substitute for interviews.';

  function para(i) { return body.getChild(i).asParagraph(); }
  function isPara(i) { return body.getChild(i).getType() === DocumentApp.ElementType.PARAGRAPH; }
  function text(i) { return isPara(i) ? para(i).getText().trim() : ''; }
  function bodyStyle(p) {
    p.setAlignment(DocumentApp.HorizontalAlignment.JUSTIFY);
    p.setLineSpacing(1.5);
    p.setSpacingBefore(12);
    p.setSpacingAfter(12);
    var t = p.editAsText();
    t.setFontFamily('Montserrat');
    t.setFontSize(11);
    t.setForegroundColor('#000000');
    t.setBold(false);
  }
  function access(p, label, url) {
    var txt = label + url;
    p.setText(txt);
    bodyStyle(p);
    var t = p.editAsText();
    t.setBold(0, label.length - 1, true);
    t.setLinkUrl(label.length, txt.length - 1, url);
    log.push('access: ' + label.trim());
  }

  var i42 = -1, i43 = -1, i7 = body.getNumChildren();
  for (var i = 0; i < body.getNumChildren(); i++) {
    var tx = text(i);
    if (tx.indexOf('4.2 Potential User Dataset') === 0) i42 = i;
    if (tx.indexOf('4.3. Complementary Website Pop-up') === 0) i43 = i;
    if (tx.indexOf('7. Final Recommendations') === 0) i7 = i;
  }
  if (i42 < 0 || i43 < 0) { log.push('section markers missing'); Logger.log(log.join('\n')); return log.join('\n'); }

  var purposeIdx = -1;
  for (var j = i42 + 1; j < i43; j++) {
    if (text(j) === 'Purpose') { purposeIdx = j; break; }
  }

  if (purposeIdx > 0) {
    for (var k = purposeIdx + 1; k < i43; k++) {
      if (!isPara(k)) continue;
      if (text(k).indexOf('Access the resource:') === 0) {
        var p = para(k);
        p.setText(PURPOSE);
        bodyStyle(p);
        log.push('purpose restored');
        break;
      }
    }
  }

  if (purposeIdx > 0) {
    for (var m = i42 + 1; m < purposeIdx; m++) {
      if (!isPara(m)) continue;
      var t2 = text(m);
      if (t2.indexOf('Access the resource:') === 0) access(para(m), 'Access the resource: ', URL_DIR);
      else if (t2.indexOf('Interview tracker:') === 0) access(para(m), 'Interview tracker: ', URL_TRACKER);
    }
  }

  for (var n = i43 + 1; n < i7; n++) {
    if (!isPara(n)) continue;
    var t3 = text(n);
    if (t3.indexOf('Access the prototype:') === 0) access(para(n), 'Access the prototype: ', URL_POPUP);
    else if (t3.indexOf('Full directory:') === 0) access(para(n), 'Full directory: ', URL_DEMO);
    else if (t3.indexOf('Survey:') === 0) access(para(n), 'Survey: ', URL_SURVEY);
    else if (t3.indexOf('Result preview:') === 0) access(para(n), 'Result preview: ', URL_RESULT);
    else if (t3.indexOf('Source code:') === 0) access(para(n), 'Source code: ', URL_REPO);
  }

  Logger.log(log.join('\n'));
  return log.join('\n');
}
