# 3.we are building a the LLM tab
# - In any session, the conversation header's view tab strip
# - Should now show a new "LLM" tab (after Trajectory)
# - Click it to see: "No LLM request data yet. Send a message to see token usage, model, and content."
# - Send a message; the table will populate with:
#   - Turn / Step numbers
#   - Model name
#   - Input / output token counts
#   - Max tokens setting
#   - Temperature setting




@ohamlab/dsh-client-ui-llm
LLM Request View Tab for the DSH (DeepSeek Harness) Web GUI.

Displays a new LLM tab in the conversation view strip, alongside Chat and Trajectory. The tab shows per-request model information, token usage (input/output), max tokens, and temperature settings — all read from the existing session snapshot tracked by the LLM adapter during streaming.

📋 Features
New tab in the conversation view header: LLM (after Trajectory)
Request table showing:
Turn / Step numbers
Model name
Input / output token counts
Max tokens configuration
Temperature setting
Fallback message: "No LLM request data yet. Send a message to see token usage, model, and content."
Reads from existing session data — no new session events required
Locale-aware: English (EN) and Chinese (ZH) supported
Standard plugin — registers via conversation.view slot, unloads cleanly
🛠️ Installation
The package is automatically included when the bundle patch is applied. No manual npm install is needed if building from the DSH harness repo.

If adding to an existing DSH harness deployment:

Ensure the bundle patch is applied: packages/bundle/web-app/cordis.patch.yml must contain the ui-llm entry (added after ui-trajectory).
