import { FileSystemNode } from '../types';

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  if (bytes === 4096) return '4.0K';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const formatDate = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } else if (days < 7) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
};

export const formatFullDate = (date: Date): string => {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

export const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
};

export const getFileIcon = (node: FileSystemNode): string => {
  if (node.type === 'directory') return '📁';
  
  const ext = getFileExtension(node.name);
  const icons: Record<string, string> = {
    'c': '⚙️',
    'h': '⚙️',
    'txt': '📄',
    'md': '📝',
    'json': '📋',
    'js': '📜',
    'ts': '📜',
    'py': '🐍',
    'html': '🌐',
    'css': '🎨',
    'zip': '📦',
    'tar': '📦',
    'gz': '📦',
    'jpg': '🖼️',
    'jpeg': '🖼️',
    'png': '🖼️',
    'gif': '🖼️',
    'pdf': '📕',
    'doc': '📘',
    'docx': '📘',
    'xls': '📗',
    'xlsx': '📗',
    'ppt': '📙',
    'pptx': '📙',
    'makefile': '🔧',
    'sh': '📟',
    'bash': '📟'
  };
  
  return icons[ext] || '📄';
};

export const getPermissionString = (node: FileSystemNode): string => {
  return node.permissions;
};

export const getPermissionDescription = (permissions: string): string[] => {
  const desc: string[] = [];
  
  // Owner permissions
  desc.push(`Owner: ${permissions[1] === 'r' ? 'Read' : '-'}, ${permissions[2] === 'w' ? 'Write' : '-'}, ${permissions[3] === 'x' ? 'Execute' : '-'}`);
  
  // Group permissions
  desc.push(`Group: ${permissions[4] === 'r' ? 'Read' : '-'}, ${permissions[5] === 'w' ? 'Write' : '-'}, ${permissions[6] === 'x' ? 'Execute' : '-'}`);
  
  // Others permissions
  desc.push(`Others: ${permissions[7] === 'r' ? 'Read' : '-'}, ${permissions[8] === 'w' ? 'Write' : '-'}, ${permissions[9] === 'x' ? 'Execute' : '-'}`);
  
  return desc;
};

export const formatLongList = (node: FileSystemNode): string => {
  const icon = getFileIcon(node);
  const size = node.type === 'directory' ? '4096' : formatFileSize(node.size);
  const date = formatDate(node.modified);
  
  return `${node.permissions}  1 ${node.owner} ${node.group}  ${size.padStart(6)}  ${date}  ${icon} ${node.name}`;
};

export const generateFileContent = (filename: string): string => {
  const ext = getFileExtension(filename);
  
  switch (ext) {
    case 'c':
      return `#include <stdio.h>

int main() {
    // Your code here
    printf("Hello, World!\\n");
    return 0;
}`;
    case 'h':
      return `#ifndef HEADER_H
#define HEADER_H

// Header file content

#endif`;
    case 'txt':
      return `This is a text file created on ${new Date().toLocaleString()}.\nFeel free to add your content here.`;
    case 'md':
      return `# Document Title

## Section 1
Your markdown content here.

## Section 2
More content.`;
    case 'json':
      return `{
  "name": "project",
  "version": "1.0.0",
  "description": "A sample JSON file"
}`;
    case 'makefile':
      return `# Makefile

CC = gcc
CFLAGS = -Wall -g
TARGET = main

all: $(TARGET)

$(TARGET): main.c
\t$(CC) $(CFLAGS) -o $(TARGET) main.c

clean:
\trm -f $(TARGET)`;
    default:
      return `File: ${filename}\nCreated: ${new Date().toLocaleString()}\n\nEmpty file`;
  }
};

export const parseCommand = (input: string): { command: string; args: string[] } => {
  const parts = input.trim().split(/\s+/);
  return {
    command: parts[0]?.toLowerCase() || '',
    args: parts.slice(1)
  };
};
