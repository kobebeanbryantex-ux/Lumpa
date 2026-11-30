param([int]$ExpectedPid,[string]$Destination)
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;using System.Collections.Generic;using System.Text;
public class SaveDialogQa {
 public delegate bool EnumProc(IntPtr h,IntPtr p);
 [DllImport("user32.dll")]public static extern bool EnumWindows(EnumProc callback,IntPtr data);
 [DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid);
 [DllImport("user32.dll")]public static extern IntPtr GetWindow(IntPtr h,uint cmd);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern int GetWindowText(IntPtr h,StringBuilder title,int max);
 public static IntPtr[] Owned(uint pid){var result=new List<IntPtr>();EnumWindows((h,d)=>{var current=h;for(int i=0;i<8&&current!=IntPtr.Zero;i++){uint owner;GetWindowThreadProcessId(current,out owner);if(owner==pid){result.Add(h);break;}current=GetWindow(current,4);}return true;},IntPtr.Zero);return result.ToArray();}
 public static string SaveWindows(){var result=new List<string>();EnumWindows((h,d)=>{var title=new StringBuilder(512);GetWindowText(h,title,512);var t=title.ToString();if(t.Contains("另存")||t.Contains("保存")||t.Contains("Save")){uint p;GetWindowThreadProcessId(h,out p);result.Add(p+":"+t);}return true;},IntPtr.Zero);return string.Join(";",result);}
}
'@
$workspace=[IO.Path]::GetFullPath((Get-Location).Path)
$targetPath=[IO.Path]::GetFullPath($Destination)
if(!$targetPath.StartsWith($workspace+[IO.Path]::DirectorySeparatorChar) -or (Test-Path -LiteralPath $targetPath)){throw 'QA output must be a new file in this workspace'}
$processCondition=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$ExpectedPid)
$deadline=[DateTime]::UtcNow.AddSeconds(15);$edit=$null;$dialog=$null
while([DateTime]::UtcNow -lt $deadline -and !$edit){
 $windows=@([SaveDialogQa]::Owned($ExpectedPid)|ForEach-Object{[System.Windows.Automation.AutomationElement]::FromHandle($_)})
 foreach($window in $windows){
  $edits=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Edit))
  foreach($candidate in $edits){if($candidate.Current.AutomationId -eq '1001' -or $candidate.Current.Name -match '文件名|File name'){ $edit=$candidate;$dialog=$window;break }}
 }
 if(!$edit){Start-Sleep -Milliseconds 100}
}
if(!$edit){$names=@();foreach($window in $windows){$names+=$window.Current.Name};throw ('The test app save dialog was not found; own windows: '+($names -join ';')+'; save dialogs: '+[SaveDialogQa]::SaveWindows())}
$value=$edit.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern);$value.SetValue($targetPath)
$buttons=$dialog.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::Button))
$save=$null;foreach($button in $buttons){if($button.Current.AutomationId -eq '1' -or $button.Current.Name -match '^保存|^Save'){ $save=$button;break }}
if(!$save){throw 'Save button missing from QA dialog'}
$save.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
Write-Output 'Saved received QA file through the native dialog.'
