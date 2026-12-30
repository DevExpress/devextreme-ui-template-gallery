const { MetadataChecker } = require('./metadata-checker');

const checker = new MetadataChecker();
if (!checker.checkMeta(require('../metaRwa.json'))) {
  process.exit(1);
}
