# Synthetic Apps Script package (no deployment included)

This isolated prototype builds the existing report parser, V2 logic, synthetic Sheets adapter and dashboard into Apps Script-compatible `Code.gs`. The procedure below stops at a local build/test unless someone separately operates a new disposable private project. Never point it at a live spreadsheet, add a trigger, or change the present service.

## Build and verify locally

Use esbuild 0.25.12 available on PATH (or supply its executable using ESBUILD_BIN), then run from the repository root:

```sh
node cloud/apps-script-scratch/build.mjs /tmp/toreca-scratch
node cloud/apps-script-scratch/smoke.mjs /tmp/toreca-scratch
```

The smoke test runs the actual bundle without Node or browser globals in its VM, stubs Apps Script services, compares the lottery identity digest to the existing parser, and verifies owner denial, one atomic synthetic write, replay without mutation, stock, and the calendar URL. This is not proof of hosted Google behavior or live intake.

## Future isolated acceptance setup

- Use a new standalone Apps Script project with its default project, Google Sheets Advanced Service, and only yourself as deployer/accessing user. Confirm `MYSELF` in the deployment UI and never change it to a broader setting. Use the bundled manifest and code.
- Bind a **different**, empty, private synthetic workbook. Set private script properties `TV_SCRATCH_OWNER_EMAIL` and `TV_SCRATCH_SPREADSHEET_ID`. Never put their values in source, logs, or Git. Use a workbook with at least 67 columns on TV Scratch and 1001 rows on TV Intake and TV Ledger. TV Scratch A1 and A2:BO2 use the arrays returned by `privateSheetsScratchSeed(emptyV2(), sha256)`; use UTF-8 SHA-256 and RAW values. TV Ledger starts blank after its header. TV Intake columns A:G are existing intake format, including A request ID, B command JSON, C business identity JSON/blank, and D status. Use synthetic rows only.
- First test the owner and a separate signed-in identity; an unavailable active identity is denied. Test calendar day and month navigation on Android. GET only reads; no POST/notification or scheduler is configured.
- To exercise one sample write only, set `TV_SCRATCH_ROW` to the approved synthetic row and `TV_SCRATCH_WRITE_ENABLED` to `synthetic-one-row` during the test; then clear the write flag. Run `runTorecaScratchReport_` manually in the editor, never over HTTP. Only `normalchat:synthetic-` request IDs are processed. Verify the exact receipt, one inventory/transaction effect, and no second effect on replay.
- Do not enable market quote imports, connect existing intake, or migrate old or real data on this prototype. Confirm the latest complete canonical export and private hosted behavior before any live migration design.

### Optional synthetic recovery window

With the same isolated workbook, set the write flag to `synthetic-three-row-window` and set `TV_SCRATCH_ROW` to the first of up to three consecutive rows. Manually run `runTorecaScratchWindow_` from the editor. It stops before starting another row after the soft 20-second budget, lock contention, or an uncertain response. Wait until the current run is finished, then use the same window to verify settled rows, retry waiting dependencies or continue untouched rows; never manufacture a new request ID. It counts results, returns no row content and stores no cursor. This is not a trigger and must not be pointed at the live intake. Clear the flag after the isolated test.
