/* ==========================================================================
   SDD 00 Factory Adapters · RAI Agency Orchestrator
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const DEFAULT_FACTORIES = [
  {
    factory_id: 'corp-core',
    floor: '1-3',
    name: 'Estructura Empresarial',
    director_id: 'DIR-01',
    protocol_version: '1.0.0',
    envPathVar: 'RAI_CORP_PATH'
  },
  {
    factory_id: 'rai-web-factory',
    floor: 4,
    name: 'RAI Web Factory',
    director_id: 'WEB-DIR-01',
    protocol_version: '1.0.0',
    envPathVar: 'RAI_WEB_FACTORY_PATH'
  },
  {
    factory_id: 'rai-media-factory',
    floor: 5,
    name: 'RAI Media Factory',
    director_id: 'MEDIA-DIR-01',
    protocol_version: '1.0.0',
    envPathVar: 'RAI_MEDIA_FACTORY_PATH'
  }
];

function probeFactory(f) {
  const configuredPath = process.env[f.envPathVar] || '';
  if (f.factory_id === 'corp-core') {
    return { ...f, connection_status: 'ONLINE_LOCAL', path_configured: true };
  }
  if (!configuredPath) {
    return { ...f, connection_status: 'DISCONNECTED', path_configured: false };
  }
  const resolved = path.resolve(configuredPath);
  const exists = fs.existsSync(resolved);
  return {
    ...f,
    connection_status: exists ? 'ONLINE_LOCAL' : 'DISCONNECTED',
    path_configured: exists
  };
}

function listFactoriesStatus() {
  return DEFAULT_FACTORIES.map(probeFactory);
}

module.exports = { listFactoriesStatus };
