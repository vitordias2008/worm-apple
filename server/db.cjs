'use strict';
const fs=require('node:fs'),path=require('node:path');
const {AsyncLocalStorage}=require('node:async_hooks');
const ctx=new AsyncLocalStorage();
const url=process.env.DATABASE_URL;
let pool,sqlite,queue=Promise.resolve();
if(url){const pg=require('pg');pg.types.setTypeParser(20,Number);pool=new pg.Pool({connectionString:url,max:4,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});pool.on('error',e=>console.error('Postgres pool:',e.message));}
else if(process.env.VERCEL){throw Error('Configure DATABASE_URL na Vercel.');}
else{const {DatabaseSync}=require('node:sqlite');const file=process.env.DB_PATH||path.join(__dirname,'../data/worm.sqlite');if(file!==':memory:')fs.mkdirSync(path.dirname(file),{recursive:true});sqlite=new DatabaseSync(file);sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');sqlite.exec(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));}
function postgresSQL(q){let i=0;const ignore=q.startsWith('INSERT OR IGNORE');q=q.replace('INSERT OR IGNORE','INSERT').replace(/\?/g,()=>'$'+(++i));if(ignore)q+=' ON CONFLICT DO NOTHING';q=q.replace(/\bmin\(moves,excluded.moves\)/g,'LEAST(level_best.moves,excluded.moves)').replace(/\bmax\(stars,excluded.stars\)/g,'GREATEST(level_best.stars,excluded.stars)').replace(/\bmin\(elapsed,excluded.elapsed\)/g,'LEAST(level_best.elapsed,excluded.elapsed)');if(q.startsWith('INSERT INTO users('))q+=' RETURNING id';return q;}
async function query(kind,q,args){if(sqlite)return sqlite.prepare(q)[kind](...args);const result=await ctx.getStore().query(postgresSQL(q),args);if(kind==='all')return result.rows;if(kind==='get')return result.rows[0];return {changes:result.rowCount,lastInsertRowid:result.rows[0]?.id};}
const get=(q,...a)=>query('get',q,a),all=(q,...a)=>query('all',q,a),run=(q,...a)=>query('run',q,a);
async function withDatabase(method,fn){if(pool){const c=await pool.connect();try{await c.query(method==='GET'?'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY':'BEGIN');if(method!=='GET')await c.query('SELECT pg_advisory_xact_lock(7231601)');const result=await ctx.run(c,fn);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}}
 const task=queue.then(async()=>{sqlite.exec('BEGIN IMMEDIATE');try{const out=await fn();sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}});queue=task.catch(()=>{});return task;}
module.exports={get,all,run,withDatabase};
