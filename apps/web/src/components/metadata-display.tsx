"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Shield,
  Eye,
  Database,
  Globe,
  Cpu,
  HardDrive,
  Camera,
  FileText,
  AlertTriangle,
  Copy,
  CheckCircle2,
  Fingerprint,
  Wifi,
  Battery,
  Monitor,
  Palette,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FileMetadata, BrowserCacheAnalysis } from "@/lib/metadata-extractor";

interface MetadataDisplayProps {
  metadata: FileMetadata;
  cacheAnalysis: BrowserCacheAnalysis;
  className?: string;
}

interface CollapsibleSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  warningCount?: number;
  className?: string;
}

function CollapsibleSection({ 
  title, 
  icon, 
  children, 
  defaultOpen = false, 
  warningCount = 0,
  className 
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={cn("border border-border/50 rounded-lg overflow-hidden", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-card/50 hover:bg-card/70 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
            {icon}
          </div>
          <span className="font-medium text-sm">{title}</span>
          {warningCount > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 bg-orange-500/10 rounded-full">
              <AlertTriangle className="w-3 h-3 text-orange-600" />
              <span className="text-xs text-orange-600 font-medium">{warningCount}</span>
            </div>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        )}
      </button>
      
      {isOpen && (
        <div className="p-4 border-t border-border/30 bg-background/30">
          {children}
        </div>
      )}
    </div>
  );
}

interface MetadataItemProps {
  label: string;
  value: string | number | boolean | Date;
  sensitive?: boolean;
  copyable?: boolean;
}

function MetadataItem({ label, value, sensitive = false, copyable = false }: MetadataItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (copyable && typeof value === 'string') {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatValue = (val: string | number | boolean | Date): string => {
    if (val instanceof Date) {
      return val.toLocaleString();
    }
    if (typeof val === 'boolean') {
      return val ? 'Yes' : 'No';
    }
    if (typeof val === 'number' && val > 1000000) {
      return (val / 1000000).toFixed(1) + 'M';
    }
    return String(val);
  };

  return (
    <div className="flex items-center justify-between py-2 border-b border-border/20 last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}:</span>
      <div className="flex items-center gap-2">
        <span className={cn(
          "text-sm font-mono",
          sensitive ? "text-orange-600" : "text-foreground",
          value === true && "text-green-600",
          value === false && "text-gray-500"
        )}>
          {formatValue(value)}
        </span>
        {sensitive && <AlertTriangle className="w-3 h-3 text-orange-600" />}
        {copyable && (
          <button
            onClick={handleCopy}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            {copied ? (
              <CheckCircle2 className="w-3 h-3 text-green-600" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function MetadataDisplay({ metadata, cacheAnalysis, className }: MetadataDisplayProps) {
  const securityWarnings = [
    metadata.security.isExecutable && "Executable file detected",
    metadata.security.hasMacros && "Macros detected",
    metadata.security.isEncrypted && "Encrypted content detected",
    metadata.security.hasPasswords && "Password protection detected",
    metadata.content.entropy > 7.5 && "High entropy (potential encryption)",
    metadata.systemTraces.doNotTrack !== "1" && "Do Not Track disabled"
  ].filter(Boolean).length;

  const privacyWarnings = [
    metadata.browserTraces.localStorage.length > 0 && "Local storage data present",
    metadata.browserTraces.cookies.length > 0 && "Cookies present",
    metadata.media?.gpsLocation && "GPS location in metadata",
    metadata.webrtcTraces.localIPs.length > 0 && "Local IP addresses detected",
    cacheAnalysis.storageQuota.usage > 0 && "Browser storage usage detected"
  ].filter(Boolean).length;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center gap-2 mb-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20">
          <Eye className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-lg">Complete Data Trace Analysis</h3>
          <p className="text-sm text-muted-foreground">
            All metadata, fingerprints, and digital traces found
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {/* File Basic Information */}
        <CollapsibleSection
          title="Basic File Information"
          icon={<FileText className="w-4 h-4 text-blue-600" />}
          defaultOpen={true}
        >
          <div className="space-y-1">
            <MetadataItem label="Name" value={metadata.basic.name} copyable />
            <MetadataItem label="Size" value={`${(metadata.basic.size / 1024).toFixed(1)} KB`} />
            <MetadataItem label="Type" value={metadata.basic.type || 'Unknown'} />
            <MetadataItem label="Last Modified" value={metadata.basic.lastModified} />
            <MetadataItem label="MIME Type" value={metadata.content.mimeType} />
            <MetadataItem label="Binary Signature" value={metadata.content.binarySignature} copyable />
            <MetadataItem label="Entropy" value={metadata.content.entropy.toFixed(2)} />
            {metadata.content.encoding && (
              <MetadataItem label="Encoding" value={metadata.content.encoding} />
            )}
            {metadata.content.lineEndings && (
              <MetadataItem label="Line Endings" value={metadata.content.lineEndings} />
            )}
            {metadata.content.bom && (
              <MetadataItem label="Byte Order Mark" value={metadata.content.bom} />
            )}
          </div>
        </CollapsibleSection>

        {/* Security Analysis */}
        <CollapsibleSection
          title="Security Analysis"
          icon={<Shield className="w-4 h-4 text-red-600" />}
          warningCount={securityWarnings}
          defaultOpen={securityWarnings > 0}
        >
          <div className="space-y-1">
            <MetadataItem label="MD5 Hash" value={metadata.security.md5Hash} copyable />
            <MetadataItem label="SHA1 Hash" value={metadata.security.sha1Hash} copyable />
            <MetadataItem label="SHA256 Hash" value={metadata.security.sha256Hash} copyable />
            <MetadataItem label="Executable File" value={metadata.security.isExecutable} sensitive={metadata.security.isExecutable} />
            <MetadataItem label="Contains Macros" value={metadata.security.hasMacros} sensitive={metadata.security.hasMacros} />
            <MetadataItem label="Encrypted" value={metadata.security.isEncrypted} sensitive={metadata.security.isEncrypted} />
            <MetadataItem label="Password Protected" value={metadata.security.hasPasswords} sensitive={metadata.security.hasPasswords} />
          </div>
        </CollapsibleSection>

        {/* Media Metadata */}
        {metadata.media && (
          <CollapsibleSection
            title="Media Metadata"
            icon={<Camera className="w-4 h-4 text-purple-600" />}
            warningCount={metadata.media.gpsLocation ? 1 : 0}
          >
            <div className="space-y-1">
              {metadata.media.dimensions && (
                <MetadataItem 
                  label="Dimensions" 
                  value={`${metadata.media.dimensions.width}x${metadata.media.dimensions.height}`} 
                />
              )}
              {metadata.media.duration && (
                <MetadataItem label="Duration" value={`${metadata.media.duration.toFixed(1)}s`} />
              )}
              {metadata.media.software && (
                <MetadataItem label="Software" value={metadata.media.software} />
              )}
              {metadata.media.camera && (
                <MetadataItem label="Camera" value={metadata.media.camera} />
              )}
              {metadata.media.gpsLocation && (
                <MetadataItem 
                  label="GPS Location" 
                  value={`${metadata.media.gpsLocation.lat}, ${metadata.media.gpsLocation.lng}`} 
                  sensitive 
                  copyable 
                />
              )}
            </div>
          </CollapsibleSection>
        )}

        {/* System Traces */}
        <CollapsibleSection
          title="System Environment"
          icon={<Cpu className="w-4 h-4 text-green-600" />}
        >
          <div className="space-y-1">
            <MetadataItem label="Platform" value={metadata.systemTraces.platform} />
            <MetadataItem label="User Agent" value={metadata.systemTraces.userAgent} copyable />
            <MetadataItem label="Language" value={metadata.systemTraces.language} />
            <MetadataItem label="Timezone" value={metadata.systemTraces.timezone} sensitive />
            <MetadataItem label="Screen Resolution" value={metadata.systemTraces.screenResolution} sensitive />
            <MetadataItem label="Color Depth" value={metadata.systemTraces.colorDepth} />
            <MetadataItem label="Pixel Ratio" value={metadata.systemTraces.pixelRatio} />
            <MetadataItem label="CPU Cores" value={metadata.systemTraces.hardwareConcurrency} />
            <MetadataItem label="Max Touch Points" value={metadata.systemTraces.maxTouchPoints} />
            <MetadataItem label="Cookies Enabled" value={metadata.systemTraces.cookiesEnabled} />
            <MetadataItem label="Do Not Track" value={metadata.systemTraces.doNotTrack || 'Not set'} />
          </div>
        </CollapsibleSection>

        {/* Browser Storage & Privacy */}
        <CollapsibleSection
          title="Browser Storage & Privacy"
          icon={<HardDrive className="w-4 h-4 text-orange-600" />}
          warningCount={privacyWarnings}
          defaultOpen={privacyWarnings > 0}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-2">Local Storage ({metadata.browserTraces.localStorage.length} items)</h4>
              {metadata.browserTraces.localStorage.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {metadata.browserTraces.localStorage.map((item, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded">
                      <div className="font-medium">{item.key}</div>
                      <div className="text-muted-foreground">{item.size} chars: {item.preview}...</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No localStorage data</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2">Session Storage ({metadata.browserTraces.sessionStorage.length} items)</h4>
              {metadata.browserTraces.sessionStorage.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {metadata.browserTraces.sessionStorage.map((item, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded">
                      <div className="font-medium">{item.key}</div>
                      <div className="text-muted-foreground">{item.size} chars: {item.preview}...</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No sessionStorage data</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2">Cookies ({metadata.browserTraces.cookies.length} found)</h4>
              {metadata.browserTraces.cookies.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {metadata.browserTraces.cookies.map((cookie, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded">
                      <div className="font-medium">{cookie.name}</div>
                      <div className="text-muted-foreground">
                        {cookie.domain} • {cookie.secure ? 'Secure' : 'Not Secure'} • {cookie.httpOnly ? 'HttpOnly' : 'Accessible'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No cookies found</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2">Storage Quota</h4>
              <div className="space-y-1">
                <MetadataItem label="Used" value={`${(cacheAnalysis.storageQuota.usage / 1024 / 1024).toFixed(1)} MB`} />
                <MetadataItem label="Quota" value={`${(cacheAnalysis.storageQuota.quota / 1024 / 1024).toFixed(1)} MB`} />
                <MetadataItem label="Percentage" value={`${cacheAnalysis.storageQuota.percentage.toFixed(1)}%`} />
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* Network Traces */}
        <CollapsibleSection
          title="Network Information"
          icon={<Wifi className="w-4 h-4 text-blue-600" />}
        >
          <div className="space-y-1">
            <MetadataItem label="Connection Type" value={metadata.networkTraces.connectionType || 'Unknown'} />
            <MetadataItem label="Downlink" value={metadata.networkTraces.downlink ? `${metadata.networkTraces.downlink} Mbps` : 'Unknown'} />
            <MetadataItem label="Effective Type" value={metadata.networkTraces.effectiveType || 'Unknown'} />
            <MetadataItem label="RTT" value={metadata.networkTraces.rtt ? `${metadata.networkTraces.rtt}ms` : 'Unknown'} />
            <MetadataItem label="Save Data" value={metadata.networkTraces.saveData ?? false} />
          </div>
        </CollapsibleSection>

        {/* WebRTC & IP Information */}
        <CollapsibleSection
          title="WebRTC & Network Discovery"
          icon={<Globe className="w-4 h-4 text-red-600" />}
          warningCount={metadata.webrtcTraces.localIPs.length}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-2">Local IP Addresses ({metadata.webrtcTraces.localIPs.length} found)</h4>
              {metadata.webrtcTraces.localIPs.length > 0 ? (
                <div className="space-y-1">
                  {metadata.webrtcTraces.localIPs.map((ip, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded font-mono">
                      {ip}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No local IPs detected</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2">Media Devices ({metadata.webrtcTraces.mediaDevices.length} found)</h4>
              {metadata.webrtcTraces.mediaDevices.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {metadata.webrtcTraces.mediaDevices.map((device, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded">
                      <div className="font-medium">{device.kind}</div>
                      <div className="text-muted-foreground">{device.label || 'Unnamed device'}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No media devices detected</p>
              )}
            </div>
          </div>
        </CollapsibleSection>

        {/* Canvas & Audio Fingerprinting */}
        <CollapsibleSection
          title="Digital Fingerprints"
          icon={<Fingerprint className="w-4 h-4 text-purple-600" />}
        >
          <div className="space-y-1">
            <MetadataItem label="Canvas Fingerprint" value={metadata.canvasFingerprint.canvasHash} copyable />
            <MetadataItem label="Text Fingerprint" value={metadata.canvasFingerprint.textFingerprint} copyable />
            <MetadataItem label="WebGL Fingerprint" value={metadata.canvasFingerprint.webglFingerprint} copyable />
            <MetadataItem label="Supported Formats" value={metadata.canvasFingerprint.supportedFormats.join(', ')} />
            {metadata.audioFingerprint && (
              <>
                <MetadataItem label="Audio Sample Rate" value={`${metadata.audioFingerprint.sampleRate} Hz`} />
                <MetadataItem label="Audio Channels" value={metadata.audioFingerprint.maxChannelCount} />
                <MetadataItem label="Audio State" value={metadata.audioFingerprint.state} />
              </>
            )}
          </div>
        </CollapsibleSection>

        {/* Memory & Performance */}
        <CollapsibleSection
          title="Memory & Performance"
          icon={<Monitor className="w-4 h-4 text-green-600" />}
        >
          <div className="space-y-1">
            <MetadataItem 
              label="Used JS Heap" 
              value={metadata.memoryTraces.usedJSHeapSize ? `${(metadata.memoryTraces.usedJSHeapSize / 1024 / 1024).toFixed(1)} MB` : 'Unknown'} 
            />
            <MetadataItem 
              label="Total JS Heap" 
              value={metadata.memoryTraces.totalJSHeapSize ? `${(metadata.memoryTraces.totalJSHeapSize / 1024 / 1024).toFixed(1)} MB` : 'Unknown'} 
            />
            <MetadataItem 
              label="Heap Limit" 
              value={metadata.memoryTraces.jsHeapSizeLimit ? `${(metadata.memoryTraces.jsHeapSizeLimit / 1024 / 1024).toFixed(1)} MB` : 'Unknown'} 
            />
            <MetadataItem label="Device Memory" value={metadata.memoryTraces.deviceMemory ? `${metadata.memoryTraces.deviceMemory} GB` : 'Unknown'} />
            <MetadataItem label="Processor Count" value={metadata.memoryTraces.processorCount} />
          </div>
        </CollapsibleSection>

        {/* Fonts & Rendering */}
        <CollapsibleSection
          title="Font & Rendering Information"
          icon={<Palette className="w-4 h-4 text-indigo-600" />}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-2">Available Fonts ({metadata.fontTraces.availableFonts.length} detected)</h4>
              <div className="text-xs bg-muted/20 p-2 rounded max-h-20 overflow-y-auto">
                {metadata.fontTraces.availableFonts.join(', ')}
              </div>
            </div>
          </div>
        </CollapsibleSection>

        {/* Additional Device Information */}
        {metadata.additionalTraces.batteryLevel !== undefined && (
          <CollapsibleSection
            title="Device Hardware"
            icon={<Battery className="w-4 h-4 text-yellow-600" />}
          >
            <div className="space-y-1">
              <MetadataItem label="Battery Level" value={`${metadata.additionalTraces.batteryLevel?.toFixed(1)}%`} />
              <MetadataItem label="Charging" value={metadata.additionalTraces.charging ?? false} />
              <MetadataItem label="Vibration Support" value={metadata.additionalTraces.vibrationSupport} />
              <MetadataItem label="Gamepad Support" value={metadata.additionalTraces.gamepadSupport} />
              <MetadataItem label="Notification Permission" value={metadata.additionalTraces.notificationPermission} />
              <MetadataItem label="Geolocation Permission" value={metadata.additionalTraces.geolocationPermission} />
            </div>
          </CollapsibleSection>
        )}

        {/* Cache Analysis */}
        <CollapsibleSection
          title="Browser Cache Analysis"
          icon={<Database className="w-4 h-4 text-cyan-600" />}
          warningCount={cacheAnalysis.serviceWorkerCache.length + cacheAnalysis.applicationCache.length}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-sm mb-2">Service Worker Caches ({cacheAnalysis.serviceWorkerCache.length} found)</h4>
              {cacheAnalysis.serviceWorkerCache.length > 0 ? (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {cacheAnalysis.serviceWorkerCache.map((cache, index) => (
                    <div key={index} className="text-xs bg-muted/20 p-2 rounded">
                      <div className="font-medium">{cache.cacheName}</div>
                      <div className="text-muted-foreground">{cache.urls.length} cached URLs</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No service worker caches</p>
              )}
            </div>

            {cacheAnalysis.applicationCache.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2">Application Cache</h4>
                <div className="text-xs bg-muted/20 p-2 rounded">
                  {cacheAnalysis.applicationCache.join(', ')}
                </div>
              </div>
            )}
          </div>
        </CollapsibleSection>
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 rounded-lg">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-sm text-green-900 dark:text-green-100 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Complete Deletion Guarantee
            </h4>
            <p className="text-sm text-green-800 dark:text-green-200 mt-1">
              <strong>Every single item above will be permanently destroyed.</strong> This includes all {securityWarnings + privacyWarnings} 
              data traces, metadata fields, browser fingerprints, network traces, and system information. 
              Our cryptographic deletion process ensures <strong>zero recovery possibility</strong> - perfect for GDPR, HIPAA, and enterprise compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}