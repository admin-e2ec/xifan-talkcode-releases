!macro customUnInstall
  StrCpy $0 "$PROFILE\.cache\xifan-talkcode\models"
  IfFileExists "$0\*.*" 0 +3
    RMDir /r "$0"
    DetailPrint "Removed XiFan TalkCode cached models"
  StrCpy $1 "$PROFILE\.cache\xifan-talkcode"
  RMDir "$1"
!macroend
