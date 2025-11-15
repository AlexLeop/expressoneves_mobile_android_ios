#!/usr/bin/env node

/**
 * Script para matar processos do Metro que estão usando a porta 8081
 */

const { exec } = require('child_process');
const os = require('os');

const platform = os.platform();
const port = process.env.RCT_METRO_PORT || 8081;

console.log(`🔍 Procurando processos usando a porta ${port}...`);

if (platform === 'win32') {
  // Windows: usar netstat e taskkill
  exec(`netstat -ano | findstr :${port}`, (error, stdout, stderr) => {
    if (error) {
      console.log(`✅ Nenhum processo encontrado na porta ${port}`);
      return;
    }
    
    const lines = stdout.trim().split('\n');
    const pids = new Set();
    
    lines.forEach(line => {
      const parts = line.trim().split(/\s+/);
      if (parts.length > 0) {
        const pid = parts[parts.length - 1];
        if (pid && !isNaN(pid)) {
          pids.add(pid);
        }
      }
    });
    
    if (pids.size === 0) {
      console.log(`✅ Nenhum processo encontrado na porta ${port}`);
      return;
    }
    
    console.log(`🔪 Encontrados ${pids.size} processo(s). Encerrando...`);
    
    pids.forEach(pid => {
      exec(`taskkill /F /PID ${pid}`, (killError) => {
        if (killError) {
          console.error(`❌ Erro ao encerrar processo ${pid}:`, killError.message);
        } else {
          console.log(`✅ Processo ${pid} encerrado com sucesso`);
        }
      });
    });
  });
} else {
  // Linux/Mac: usar lsof
  exec(`lsof -ti:${port}`, (error, stdout, stderr) => {
    if (error || !stdout.trim()) {
      console.log(`✅ Nenhum processo encontrado na porta ${port}`);
      return;
    }
    
    const pids = stdout.trim().split('\n').filter(pid => pid);
    
    console.log(`🔪 Encontrados ${pids.length} processo(s). Encerrando...`);
    
    pids.forEach(pid => {
      exec(`kill -9 ${pid}`, (killError) => {
        if (killError) {
          console.error(`❌ Erro ao encerrar processo ${pid}:`, killError.message);
        } else {
          console.log(`✅ Processo ${pid} encerrado com sucesso`);
        }
      });
    });
  });
}

