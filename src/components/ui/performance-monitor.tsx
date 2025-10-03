"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMemoryMonitor, useNetworkStatus } from '@/lib/performance-utils';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  Monitor, 
  Zap,
  Eye,
  EyeOff
} from 'lucide-react';

interface PerformanceMonitorProps {
  className?: string;
}

export function PerformanceMonitor({ className }: PerformanceMonitorProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [renderTime, setRenderTime] = useState<number>(0);
  const memoryInfo = useMemoryMonitor();
  const { isOnline, connectionType } = useNetworkStatus();

  useEffect(() => {
    const startTime = performance.now();
    return () => {
      const endTime = performance.now();
      setRenderTime(endTime - startTime);
    };
  }, []);

  if (!isVisible) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsVisible(true)}
        className={`fixed bottom-4 right-4 z-50 ${className}`}
      >
        <Activity className="h-4 w-4" />
      </Button>
    );
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getConnectionColor = () => {
    if (!isOnline) return 'text-red-600';
    switch (connectionType) {
      case '4g':
      case 'wifi':
        return 'text-green-600';
      case '3g':
        return 'text-yellow-600';
      case '2g':
      case 'slow-2g':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Card className={`fixed bottom-4 right-4 z-50 w-80 ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center space-x-2">
            <Monitor className="h-4 w-4" />
            <span>Performance Monitor</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsVisible(false)}
          >
            <EyeOff className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Network Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Wifi className={`h-4 w-4 ${getConnectionColor()}`} />
            ) : (
              <WifiOff className="h-4 w-4 text-red-600" />
            )}
            <span className="text-sm">Conexão</span>
          </div>
          <Badge variant={isOnline ? 'success' : 'destructive'}>
            {isOnline ? connectionType.toUpperCase() : 'Offline'}
          </Badge>
        </div>

        {/* Render Performance */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="h-4 w-4 text-blue-600" />
            <span className="text-sm">Render Time</span>
          </div>
          <Badge variant={renderTime > 100 ? 'destructive' : 'success'}>
            {renderTime.toFixed(2)}ms
          </Badge>
        </div>

        {/* Memory Usage */}
        {memoryInfo && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm">Memória Usada</span>
              <Badge variant="outline">
                {formatBytes(memoryInfo.usedJSHeapSize)}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Limite de Memória</span>
              <Badge variant="outline">
                {formatBytes(memoryInfo.jsHeapSizeLimit)}
              </Badge>
            </div>
            
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${(memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100}%`
                }}
              />
            </div>
          </>
        )}

        {/* FPS Counter */}
        <FPSCounter />
        
        {/* Page Load Time */}
        <PageLoadTime />
      </CardContent>
    </Card>
  );
}

function FPSCounter() {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const countFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (currentTime - lastTime)));
        frameCount = 0;
        lastTime = currentTime;
      }
      
      animationId = requestAnimationFrame(countFPS);
    };

    animationId = requestAnimationFrame(countFPS);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">FPS</span>
      <Badge variant={fps < 30 ? 'destructive' : fps < 50 ? 'warning' : 'success'}>
        {fps}
      </Badge>
    </div>
  );
}

function PageLoadTime() {
  const [loadTime, setLoadTime] = useState<number>(0);

  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      const loadTime = navigation.loadEventEnd - navigation.navigationStart;
      setLoadTime(loadTime);
    }
  }, []);

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">Page Load</span>
      <Badge variant={loadTime > 3000 ? 'destructive' : 'success'}>
        {(loadTime / 1000).toFixed(2)}s
      </Badge>
    </div>
  );
}