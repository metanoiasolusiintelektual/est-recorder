const APP = {
  NAME: 'EST — English Speaking Test',
  SESSION_HOURS: 6,
  MAX_VIDEO_BYTES: 4 * 1024 * 1024
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(APP.NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function setupEst() {
  const result = initializeDatabase_();
  return result;
}

function getPublicConfig() {
  return {
    appName: APP.NAME,
    maxVideoBytes: APP.MAX_VIDEO_BYTES,
    categories: getCategories_()
  };
}
