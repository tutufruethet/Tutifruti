#!/bin/bash
cd "$(dirname "$0")/.."; export SKIP=1; rm -f gl/log3d
(node gl/r3d.js A 5092 5157 150.5 F 3; node gl/r3d.js B 5783 5925 192.766667 F 3) >> gl/log3d 2>&1 &
(node gl/r3d.js A 5188 5330 150.5 F 3) >> gl/log3d 2>&1 &
(node gl/r3d.js A 5330 5403 150.5 F 3; node gl/r3d.js B 6050 6113 192.766667 F 3; node gl/r3d.js B 5925 6050 192.766667 F 2) >> gl/log3d 2>&1 &
wait; echo FIM3D >> gl/log3d
