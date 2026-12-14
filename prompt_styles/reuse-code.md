Add relative timestamps to Field Notes using the date-fns package. Read this repository’s rules and dependency files first. Check the package’s official documentation, source, license and compatibility with the project before installing. Keep the current version if it already meets the need. Otherwise install an exact compatible version with npm and update the lockfile.

Create one small formatter behind a typed function. Use a fixed reference time in tests, handle invalid input gracefully, and keep the exact local date and time available to readers and assistive technology. Preserve created_at in storage and the newest-first sort.

Test “just now”, an older date and a malformed timestamp. Run the project tests and production build. Report the version, documentation link, license, changed files and check results. If permission to use the code is unclear, leave it out and describe the blocker.
