param([int]$OverlayPid,[int]$X,[int]$Y,[int]$Width,[int]$Height,[string]$Ready,[string]$Result)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public static class LumpaUnderlayDpi {
 [DllImport("user32.dll")] public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
 public delegate bool EnumWindow(IntPtr window,IntPtr data);
 [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindow callback,IntPtr data);
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window,out uint process);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
 [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr window,IntPtr after,int x,int y,int cx,int cy,uint flags);
 public static void RaiseTestApp(uint expected) {EnumWindows((window,data)=>{uint process;GetWindowThreadProcessId(window,out process);if(process==expected&&IsWindowVisible(window))SetWindowPos(window,new IntPtr(-1),0,0,0,0,19);return true;},IntPtr.Zero);}
}
'@
[void][LumpaUnderlayDpi]::SetThreadDpiAwarenessContext([IntPtr]::new(-4))
$form=New-Object System.Windows.Forms.Form
$form.Text='Lumpa click-through test target'
$form.FormBorderStyle='None'
$form.ShowInTaskbar=$false
$form.TopMost=$true
$form.StartPosition='Manual'
$form.Bounds=New-Object System.Drawing.Rectangle($X,$Y,$Width,$Height)
$form.BackColor=[System.Drawing.Color]::LightSlateGray
$form.Add_Shown({$form.Activate();[LumpaUnderlayDpi]::RaiseTestApp([uint32]$OverlayPid);[System.IO.File]::WriteAllText($Ready,($form.Bounds.ToString()))})
$form.Add_MouseDown({[System.IO.File]::WriteAllText($Result,'clicked-through')})
try{[System.Windows.Forms.Application]::Run($form)}finally{$form.Dispose()}
