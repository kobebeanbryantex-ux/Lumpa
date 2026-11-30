param([string]$Fixture,[string]$ReadyFile)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public class FileSourceDpi {
 [DllImport("user32.dll")]public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
 [DllImport("user32.dll")]public static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int width,int height,uint flags);
 [DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr hwnd,int cmd);
}
'@
[void][FileSourceDpi]::SetThreadDpiAwarenessContext([IntPtr]::new(-4))
$workspace=[IO.Path]::GetFullPath((Get-Location).Path)
$fixturePath=[IO.Path]::GetFullPath($Fixture);$readyPath=[IO.Path]::GetFullPath($ReadyFile)
if(!$fixturePath.StartsWith($workspace+[IO.Path]::DirectorySeparatorChar) -or !$readyPath.StartsWith($workspace+[IO.Path]::DirectorySeparatorChar)){throw 'Invalid file drag fixture path'}
$sourceForm=[Windows.Forms.Form]::new();$sourceForm.Text='Lumpa QA file source';$sourceForm.AutoScaleMode=[Windows.Forms.AutoScaleMode]::None;$sourceForm.Size=[Drawing.Size]::new(300,150);$sourceForm.StartPosition=[Windows.Forms.FormStartPosition]::Manual;$sourceForm.Location=[Drawing.Point]::new(300,180);$sourceForm.TopMost=$true
$fileButton=[Windows.Forms.Button]::new();$fileButton.Dock=[Windows.Forms.DockStyle]::Fill;$fileButton.Text='Drag QA file to Lumpa';$sourceForm.Controls.Add($fileButton)
$fileButton.add_MouseDown({param($sender,$eventArgs);if($eventArgs.Button -eq [Windows.Forms.MouseButtons]::Left){$fileData=[Windows.Forms.DataObject]::new();$fileData.SetData([Windows.Forms.DataFormats]::FileDrop,[string[]]@($fixturePath));[void]$fileButton.DoDragDrop($fileData,[Windows.Forms.DragDropEffects]::Copy)}})
$readyTimer=[Windows.Forms.Timer]::new();$readyTimer.Interval=500
$readyTimer.add_Tick({$readyTimer.Stop();[void][FileSourceDpi]::ShowWindow($sourceForm.Handle,5);[void][FileSourceDpi]::SetWindowPos($sourceForm.Handle,[IntPtr]::new(-1),300,180,300,150,64);[void]$sourceForm.Activate();$sourceForm.BringToFront();$sourceForm.Update();$point=$fileButton.PointToScreen([Drawing.Point]::new(45,40));@{x=$point.X;y=$point.Y;process=$PID;handle=$sourceForm.Handle.ToInt64()}|ConvertTo-Json|Set-Content -LiteralPath $readyPath -Encoding utf8})
$sourceForm.add_Shown({$readyTimer.Start()})
[Windows.Forms.Application]::Run($sourceForm)
