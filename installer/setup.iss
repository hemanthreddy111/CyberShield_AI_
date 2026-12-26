[Setup]
AppName=CyberShield AI
AppVersion=1.0
DefaultDirName={autopf}\CyberShield AI
DefaultGroupName=CyberShield AI
PrivilegesRequired=lowest
OutputDir=..\out
OutputBaseFilename=CyberShield-Setup
UninstallDisplayIcon={app}\CyberShield.exe
[Files]
Source: "..\dist\CyberShield.exe"; DestDir: "{app}"
[Icons]
Name: "{group}\CyberShield AI"; Filename: "{app}\CyberShield.exe"
Name: "{autodesktop}\CyberShield AI"; Filename: "{app}\CyberShield.exe"
[Run]
Filename: "{app}\CyberShield.exe"; Description: "Open CyberShield AI"; Flags: postinstall nowait
