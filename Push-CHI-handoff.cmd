@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem Publish exactly the locally committed Markdown file, preserving every other path on main.
set "FILE=CHI-2027-HANDOFF.md"
set "DEST=https://github.com/danvisai/SDFusion.git"
pushd "%~dp0git-handoff" || exit /b 1
set "GIT_INDEX_FILE=%CD%\.git\publish-handoff.index"
echo Fetching the current main branch from %DEST%
git fetch --no-tags --depth=1 --filter=blob:none "%DEST%" refs/heads/main
if errorlevel 1 goto failed
git read-tree FETCH_HEAD
if errorlevel 1 goto failed
git ls-files --error-unmatch -- "%FILE%" >nul 2>nul
if not errorlevel 1 goto exists
git restore --source=handoff --staged -- "%FILE%"
if errorlevel 1 goto failed
git diff --cached --check FETCH_HEAD -- "%FILE%"
if errorlevel 1 goto failed
git diff --cached --stat FETCH_HEAD
if errorlevel 1 goto failed
set "TREE="
for /f "delims=" %%T in ('git write-tree') do set "TREE=%%T"
if not defined TREE goto failed
set "COMMIT="
for /f "delims=" %%C in ('git commit-tree %TREE% -p FETCH_HEAD -m "Document the Generative Towns CHI 2027 demo handoff"') do set "COMMIT=%%C"
if not defined COMMIT goto failed
rem Push only a fast-forward. Git rejects a concurrent update to main.
git push "%DEST%" "%COMMIT%:refs/heads/main"
if errorlevel 1 goto failed
echo Published %FILE% at %COMMIT%.
goto success
:exists
git diff --quiet FETCH_HEAD handoff -- "%FILE%"
if errorlevel 1 (
  echo The remote already contains a different handoff. Nothing was overwritten.
  goto failed
)
echo The same handoff is already on main.
:success
echo On the other computer, run git pull --ff-only while on main.
popd
if /i not "%~1"=="--no-pause" pause
exit /b 0
:failed
echo Could not complete publication. Check the Git message above.
popd
if /i not "%~1"=="--no-pause" pause
exit /b 1
