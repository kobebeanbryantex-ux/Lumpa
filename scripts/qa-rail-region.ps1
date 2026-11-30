param([int]$ExpectedPid,[int]$X,[int]$Y,[switch]$ExpectedInside)
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public class RailRegionQa {
 public delegate bool EnumProc(IntPtr hwnd,IntPtr data);
 [DllImport("user32.dll")]public static extern bool EnumWindows(EnumProc callback,IntPtr data);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern int GetWindowText(IntPtr hwnd,System.Text.StringBuilder text,int count);
 public static string OwnedTitles(uint pid){var titles=new System.Collections.Generic.List<string>();EnumWindows((h,d)=>{uint p;GetWindowThreadProcessId(h,out p);if(p==pid){var s=new System.Text.StringBuilder(512);GetWindowText(h,s,512);titles.Add(h+":"+s.ToString());}return true;},IntPtr.Zero);return string.Join(";",titles);}
 public static IntPtr FindRail(uint pid){IntPtr found=IntPtr.Zero;EnumWindows((h,d)=>{uint p;GetWindowThreadProcessId(h,out p);if(p==pid){var s=new System.Text.StringBuilder(512);GetWindowText(h,s,512);if(s.ToString()=="Lumpa 好友侧栏"){found=h;return false;}}return true;},IntPtr.Zero);return found;}
 [DllImport("user32.dll")]public static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern IntPtr FindWindow(string cls,string title);
 [DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr hwnd,out uint pid);
 [DllImport("user32.dll")]public static extern int GetWindowRgn(IntPtr hwnd,IntPtr rgn);
 [DllImport("gdi32.dll")]public static extern IntPtr CreateRectRgn(int a,int b,int c,int d);
 [DllImport("gdi32.dll")]public static extern bool PtInRegion(IntPtr rgn,int x,int y);
 [DllImport("gdi32.dll")]public static extern bool DeleteObject(IntPtr handle);
}
'@
[void][RailRegionQa]::SetThreadDpiAwarenessContext([IntPtr]::new(-4))
$hwnd=[RailRegionQa]::FindRail($ExpectedPid);$owner=[uint32]0
[void][RailRegionQa]::GetWindowThreadProcessId($hwnd,[ref]$owner)
if(!$hwnd -or $owner -ne $ExpectedPid){throw ("Rail does not belong to this QA app; hwnd=$hwnd owner=$owner expected=$ExpectedPid owned="+[RailRegionQa]::OwnedTitles($ExpectedPid))}
$region=[RailRegionQa]::CreateRectRgn(0,0,0,0)
try{if([RailRegionQa]::GetWindowRgn($hwnd,$region) -eq 0){throw 'No native clipping region'};$inside=[RailRegionQa]::PtInRegion($region,$X,$Y);if($inside -ne [bool]$ExpectedInside){throw "Unexpected clipping hit: $inside"};Write-Output "rail native hit=$inside"}finally{[void][RailRegionQa]::DeleteObject($region)}
