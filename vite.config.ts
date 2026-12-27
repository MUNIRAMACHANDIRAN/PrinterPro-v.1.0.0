import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { execFile } from 'node:child_process';
import { platform } from 'node:os';

interface DetectedPrinter {
  id: string;
  name: string;
  vendor: string;
  type: 'pvc' | 'inkjet' | 'laser' | 'virtual';
  maxDpi: number;
  supportsDuplex: boolean;
  status: 'online' | 'idle' | 'busy' | 'offline';
  recommendedPaper:
    | 'pvc_glossy'
    | 'pvc_matte'
    | 'pvc_inkjet'
    | 'photo_glossy'
    | 'photo_matte'
    | 'plain_a4'
    | 'cardstock_300'
    | 'legal_bond';
  description: string;
  isLocal: boolean;
  isDefault: boolean;
  driverName?: string;
  portName?: string;
  shared?: boolean;
}

function classifyPrinter(name: string, driverName = ''): {
  vendor: string;
  type: DetectedPrinter['type'];
  maxDpi: number;
  supportsDuplex: boolean;
  recommendedPaper: DetectedPrinter['recommendedPaper'];
} {
  const text = `${name} ${driverName}`.toLowerCase();

  if (
    text.includes('pdf') ||
    text.includes('xps') ||
    text.includes('onenote') ||
    text.includes('fax') ||
    text.includes('document writer')
  ) {
    return {
      vendor: text.includes('microsoft') ? 'Microsoft' : 'Virtual',
      type: 'virtual',
      maxDpi: 1200,
      supportsDuplex: true,
      recommendedPaper: 'plain_a4',
    };
  }

  if (
    text.includes('evolis') ||
    text.includes('zebra') ||
    text.includes('fargo') ||
    text.includes('magicard') ||
    text.includes('datacard') ||
    text.includes('primacy') ||
    text.includes('dtc') ||
    text.includes('pvc') ||
    text.includes('card printer')
  ) {
    return {
      vendor: text.includes('evolis')
        ? 'Evolis'
        : text.includes('zebra')
        ? 'Zebra'
        : text.includes('fargo')
        ? 'HID Fargo'
        : text.includes('magicard')
        ? 'Magicard'
        : 'PVC Card',
      type: 'pvc',
      maxDpi: 600,
      supportsDuplex: text.includes('duplex') || text.includes('primacy') || text.includes('zc300'),
      recommendedPaper: 'pvc_glossy',
    };
  }

  if (
    text.includes('epson') ||
    text.includes('canon') ||
    text.includes('pixma') ||
    text.includes('deskjet') ||
    text.includes('officejet') ||
    text.includes('ink tank') ||
    text.includes('ecotank') ||
    text.includes('inkjet')
  ) {
    const isPvcTray = text.includes('l805') || text.includes('l850') || text.includes('l8050') || text.includes('l180');
    return {
      vendor: text.includes('epson') ? 'Epson' : text.includes('canon') ? 'Canon' : text.includes('hp') ? 'HP' : 'Inkjet',
      type: 'inkjet',
      maxDpi: 1200,
      supportsDuplex: text.includes('duplex'),
      recommendedPaper: isPvcTray ? 'pvc_inkjet' : 'photo_glossy',
    };
  }

  if (
    text.includes('laser') ||
    text.includes('hp') ||
    text.includes('brother') ||
    text.includes('kyocera') ||
    text.includes('ricoh') ||
    text.includes('xerox') ||
    text.includes('samsung') ||
    text.includes('lexmark')
  ) {
    return {
      vendor: text.includes('hp')
        ? 'HP'
        : text.includes('brother')
        ? 'Brother'
        : text.includes('kyocera')
        ? 'Kyocera'
        : text.includes('ricoh')
        ? 'Ricoh'
        : text.includes('xerox')
        ? 'Xerox'
        : 'Laser',
      type: 'laser',
      maxDpi: 600,
      supportsDuplex: true,
      recommendedPaper: 'plain_a4',
    };
  }

  return {
    vendor: 'System',
    type: 'inkjet',
    maxDpi: 600,
    supportsDuplex: false,
    recommendedPaper: 'plain_a4',
  };
}

function mapWindowsStatus(status: number | string | undefined): DetectedPrinter['status'] {
  if (typeof status === 'string') {
    const s = status.toLowerCase();
    if (s.includes('offline') || s.includes('error') || s.includes('stopped')) return 'offline';
    if (s.includes('print') || s.includes('busy') || s.includes('warming')) return 'busy';
    if (s.includes('idle') || s.includes('paused')) return 'idle';
    return 'online';
  }
  // Windows PrinterStatus enum: 0=Normal, 1=Paused, 2=Error, 3=PendingDeletion, 4=PaperJam, 7=Offline, 10=Printing
  if (status === 2 || status === 3 || status === 4 || status === 7) return 'offline';
  if (status === 10 || status === 11) return 'busy';
  if (status === 1) return 'idle';
  return 'online';
}

function detectOsPrinters(): Promise<DetectedPrinter[]> {
  return new Promise((resolve) => {
    const osName = platform();

    if (osName === 'win32') {
      const psScript = [
        '$ErrorActionPreference = [System.Management.Automation.ActionPreference]::SilentlyContinue',
        'Add-Type -AssemblyName System.Drawing',
        '$def = (New-Object System.Drawing.Printing.PrinterSettings).PrinterName',
        '$items = Get-Printer | Select-Object Name, DriverName, PortName, PrinterStatus, Shared',
        '$out = @($items | ForEach-Object { [pscustomobject]@{ Name=$_.Name; DriverName=$_.DriverName; PortName=$_.PortName; PrinterStatus=$_.PrinterStatus.ToString(); Shared=[bool]$_.Shared; Default=($_.Name -eq $def) } })',
        '$out | ConvertTo-Json -Compress',
      ].join('; ');

      execFile(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command', psScript],
        { timeout: 20000, maxBuffer: 1024 * 1024, windowsHide: true },
        (err, stdout) => {
          if (err || !stdout.trim()) {
            resolve([]);
            return;
          }
          try {
            const parsed = JSON.parse(stdout.trim());
            const arr = Array.isArray(parsed) ? parsed : [parsed];
            const printers: DetectedPrinter[] = arr
              .filter((p) => p && p.Name)
              .map((p) => {
                const name = String(p.Name);
                const driverName = p.DriverName ? String(p.DriverName) : '';
                const portName = p.PortName ? String(p.PortName) : '';
                const meta = classifyPrinter(name, driverName);
                const isDefault = Boolean(p.Default);
                const status = mapWindowsStatus(p.PrinterStatus);
                return {
                  id: `local_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
                  name,
                  vendor: meta.vendor,
                  type: meta.type,
                  maxDpi: meta.maxDpi,
                  supportsDuplex: meta.supportsDuplex,
                  status,
                  recommendedPaper: meta.recommendedPaper,
                  description: `${driverName || 'OS Driver'}${portName ? ` • ${portName}` : ''}`,
                  isLocal: true,
                  isDefault,
                  driverName,
                  portName,
                  shared: Boolean(p.Shared),
                };
              });

            // Put default printer first, then physical printers, then virtual printers
            printers.sort((a, b) => {
              if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
              if ((a.type === 'virtual') !== (b.type === 'virtual')) {
                return a.type === 'virtual' ? 1 : -1;
              }
              return a.name.localeCompare(b.name);
            });

            resolve(printers);
          } catch {
            resolve([]);
          }
        }
      );
      return;
    }

    // macOS / Linux fallback via CUPS lpstat
    execFile('lpstat', ['-p', '-d'], { timeout: 6000 }, (err, stdout) => {
      if (err || !stdout.trim()) {
        resolve([]);
        return;
      }
      const lines = stdout.split(/\r?\n/);
      let defaultName = '';
      for (const l of lines) {
        const m = l.match(/system default destination:\s*(.+)/i);
        if (m) defaultName = m[1].trim();
      }
      const printers: DetectedPrinter[] = [];
      for (const l of lines) {
        const m = l.match(/^printer\s+(\S+)\s+(.+)$/i);
        if (!m) continue;
        const name = m[1];
        const statusText = m[2].toLowerCase();
        const meta = classifyPrinter(name);
        printers.push({
          id: `local_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
          name,
          vendor: meta.vendor,
          type: meta.type,
          maxDpi: meta.maxDpi,
          supportsDuplex: meta.supportsDuplex,
          status: statusText.includes('disabled')
            ? 'offline'
            : statusText.includes('printing')
            ? 'busy'
            : 'online',
          recommendedPaper: meta.recommendedPaper,
          description: `CUPS Printer • ${statusText}`,
          isLocal: true,
          isDefault: name === defaultName,
        });
      }
      resolve(printers);
    });
  });
}

function localPrinterPlugin(): Plugin {
  const handlePrinters = async (req: any, res: any, next: () => void) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath !== '/api/printers' && urlPath !== '/api/printers/refresh') {
      next();
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    try {
      const printers = await detectOsPrinters();
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          platform: platform(),
          detectedAt: new Date().toISOString(),
          count: printers.length,
          printers,
        })
      );
    } catch (e) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, printers: [], error: String(e) }));
    }
  };

  return {
    name: 'printflow-local-printer-detector',
    configureServer(server) {
      server.middlewares.use(handlePrinters);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handlePrinters);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localPrinterPlugin()],
  optimizeDeps: {
    include: ['pdfjs-dist'],
  },
});
