const path = require('path');
const fs = require('fs');

global.KuRuMiV3 = {
  commands: new Map(),
  events: new Map(),
  onReply: new Map(),
  onReaction: new Map(),
  config: {},
  client: null,
  realtime: null,
  api: null,
  startTime: Date.now(),
  
  utils: null,
  colors: null,
  log: null,
  
  userData: null,
  threadData: null,
  
  adminUIDs: [],
  botName: 'InstagramBot',
  prefix: '/'
};

const { colors } = require('./func/colors.js');
const log = require('./logger/log.js');
const config = require('./config.json');

global.KuRuMiV3.colors = colors;
global.KuRuMiV3.log = log;
global.KuRuMiV3.config = config;
global.KuRuMiV3.adminUIDs = config.adminUIDs || [];
global.KuRuMiV3.botName = config.botName || 'InstagramBot';
global.KuRuMiV3.prefix = config.prefix || '-';

const login = require('./bot/login/login.js');
const loadData = require('./bot/loadData.js');
const utils = require('./utils.js');

global.KuRuMiV3.utils = utils;
global.utils = utils;

async function main() {
  try {
    console.clear();
    
    const { client, realtime, api } = await login();
    
    global.KuRuMiV3.client = client;
    global.KuRuMiV3.realtime = realtime;
    global.KuRuMiV3.api = api;
    
    await loadData();
    
    const { handleMessage } = require('./bot/handler/handlerEvents.js');
    
    if (realtime) {
      realtime.on('message_live', async (data) => {
        try {
          await handleMessage(data);
        } catch (err) {
          log.error('MESSAGE', err.message);
        }
      });
      
      realtime.on('error', (err) => {
        log.error('REALTIME', err.message);
      });
      
      realtime.on('disconnect', () => {
        log.warn('REALTIME', 'Disconnected from Instagram');
        if (config.options.autoReconnect) {
          setTimeout(async () => {
            log.info('REALTIME', 'Attempting to reconnect...');
            try {
              await realtime.connect();
              log.success('REALTIME', 'Reconnected successfully');
            } catch (e) {
              log.error('REALTIME', 'Reconnect failed: ' + e.message);
            }
          }, config.options.reconnectDelay || 5000);
        }
      });
    }
    
    log.success('BOT', `${global.KuRuMiV3.botName} is now running!`);
    log.info('BOT', `Prefix: ${global.KuRuMiV3.prefix}`);
    log.info('BOT', `Commands: ${global.KuRuMiV3.commands.size} | Events: ${global.KuRuMiV3.events.size}`);
    
  } catch (error) {
    log.error('STARTUP', error.message);
    process.exit(1);
  }
}

main();

process.on('unhandledRejection', (reason, promise) => {
  log.error('UNHANDLED', reason?.message || reason);
});

process.on('uncaughtException', (error) => {
  log.error('UNCAUGHT', error.message);
});
