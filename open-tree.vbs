' 星钻圣诞树 · 桌面快捷方式用：确保本地服务在跑，然后用默认浏览器打开固定地址
Option Explicit
Dim sh, fso, base, nodeExe
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
base = fso.GetParentFolderName(WScript.ScriptFullName)

nodeExe = "D:\nodejs\node.exe"
If Not fso.FileExists(nodeExe) Then nodeExe = "node"

sh.CurrentDirectory = base
' 起服务（已运行则因端口占用自行退出），然后开浏览器
sh.Run """" & nodeExe & """ """ & base & "\serve.mjs"" 8932", 0, False
WScript.Sleep 900
sh.Run "http://127.0.0.1:8932/", 1, False
