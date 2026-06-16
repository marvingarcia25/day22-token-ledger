import { spawn } from 'node:child_process';

// Generic binary runner. Returns { stdout, stderr, code, error }.
// shell:true is used on Windows so bare names like `rtk` resolve via PATH/PATHEXT.
// In shell mode a binary path containing spaces must be quoted, or the shell
// splits it (e.g. "C:\Program Files\..." -> "C:\Program").
export function runBin(bin, args, opts = {}) {
  return new Promise((resolve) => {
    let stdout = '', stderr = '';
    const useShell = opts.shell ?? process.platform === 'win32';
    const cmd = useShell && /\s/.test(bin) ? `"${bin}"` : bin;
    const child = spawn(cmd, args, { ...opts, shell: useShell });
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', err => resolve({ stdout, stderr, code: -1, error: err.message }));
    child.on('close', code => resolve({
      stdout, stderr, code,
      error: code === 0 ? null : `exit ${code}: ${stderr.trim() || 'command failed'}`,
    }));
  });
}

export async function runBinJson(bin, args, opts = {}) {
  const r = await runBin(bin, args, opts);
  if (r.error) return { data: null, error: r.error };
  try {
    return { data: JSON.parse(r.stdout), error: null };
  } catch {
    return { data: null, error: 'invalid JSON from command' };
  }
}

// RTK convenience wrappers used by sources.js.
export const runRtk = (args, opts) => runBin('rtk', args, opts);
export const runRtkJson = (args, opts) => runBinJson('rtk', args, opts);
