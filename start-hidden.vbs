' 星钻圣诞树 · 静默启动本地服务（开机自启用它，不弹黑窗）
' 端口固定 8932 → 地址固定 http://127.0.0.1:8932/
Option Explicit
Dim sh, fso, base, nodeExe

Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
base = fso.GetParentFolderName(WScript.ScriptFullName)

nodeExe = "D:\nodejs\node.exe"
If Not fso.FileExists(nodeExe) Then nodeExe = "node"

' 已在运行时会因端口占用自行退出，无需额外判断
sh.CurrentDirectory = base
sh.Run """" & nodeExe & """ """ & base & "\serve.mjs"" 8932", 0, False
