
(() => {
    "use strict";

    // --------------------------------------------------
    // API CONFIGURATION
    // --------------------------------------------------

    const API_BASE = window.location.origin;

    // --------------------------------------------------
    // DOM ELEMENTS
    // --------------------------------------------------

    const form = document.getElementById("predict-form");
    const submitBtn = document.getElementById("submit-btn");
    const resetBtn = document.getElementById("reset-btn");
    const errorRetryBtn = document.getElementById("error-retry-btn");

    const stateIdle = document.getElementById("state-idle");
    const stateLoading = document.getElementById("state-loading");
    const stateResult = document.getElementById("state-result");
    const stateError = document.getElementById("state-error");

    const scoreNumberEl = document.getElementById("score-number");
    const scoreBandEl = document.getElementById("score-band");
    const scoreContextEl = document.getElementById("score-context");
    const gaugeFill = document.getElementById("gauge-fill");
    const errorCopyEl = document.getElementById("error-copy");

    const segGroup = document.getElementById("stress_level_group");
    const stressHiddenInput = document.getElementById("stress_level");

    const GAUGE_ARC_LENGTH = 314;

    // Check whether required HTML elements exist
    if (
        !form ||
        !submitBtn ||
        !stateIdle ||
        !stateLoading ||
        !stateResult ||
        !stateError
    ) {
        console.error("Required HTML elements are missing.");
        return;
    }

    // --------------------------------------------------
    // DRAW GAUGE TICKS
    // --------------------------------------------------

    function drawTicks() {

        document.querySelectorAll(".gauge-ticks").forEach((group) => {

            group.innerHTML = "";

            const cx = 120;
            const cy = 140;
            const rOuter = 100;
            const rInner = 90;

            for (let i = 0; i <= 10; i += 2) {

                const angle = Math.PI - (i / 10) * Math.PI;

                const x1 = cx + rOuter * Math.cos(angle);
                const y1 = cy - rOuter * Math.sin(angle);

                const x2 = cx + rInner * Math.cos(angle);
                const y2 = cy - rInner * Math.sin(angle);

                const line = document.createElementNS(
                    "http://www.w3.org/2000/svg",
                    "line"
                );

                line.setAttribute("x1", x1.toFixed(1));
                line.setAttribute("y1", y1.toFixed(1));
                line.setAttribute("x2", x2.toFixed(1));
                line.setAttribute("y2", y2.toFixed(1));

                group.appendChild(line);
            }
        });
    }

    drawTicks();

    // --------------------------------------------------
    // STRESS LEVEL SELECTION
    // --------------------------------------------------

    if (segGroup && stressHiddenInput) {

        segGroup.querySelectorAll(".seg-btn").forEach((btn) => {

            btn.addEventListener("click", () => {

                segGroup.querySelectorAll(".seg-btn").forEach((button) => {
                    button.classList.remove("active");
                });

                btn.classList.add("active");

                stressHiddenInput.value = btn.dataset.value;

                clearFieldError(stressHiddenInput);
            });
        });
    }

    // --------------------------------------------------
    // FIELD ERROR HELPERS
    // --------------------------------------------------

    function fieldWrapper(input) {
        return input.closest(".field");
    }

    function setFieldError(input, message) {

        const wrap = fieldWrapper(input);

        if (!wrap) return;

        wrap.classList.add("field-error");

        const msgEl = wrap.querySelector(".error-msg");

        if (msgEl) {
            msgEl.textContent = message;
        }
    }

    function clearFieldError(input) {

        const wrap = fieldWrapper(input);

        if (!wrap) return;

        wrap.classList.remove("field-error");

        const msgEl = wrap.querySelector(".error-msg");

        if (msgEl) {
            msgEl.textContent = "";
        }
    }

    function clearAllErrors() {

        form.querySelectorAll(".field").forEach((field) => {
            field.classList.remove("field-error");
        });

        form.querySelectorAll(".error-msg").forEach((msg) => {
            msg.textContent = "";
        });
    }

    // --------------------------------------------------
    // FORM VALIDATION
    // --------------------------------------------------

    function validate(payload) {

        const errors = [];

        const numericChecks = [
            ["age", 10, 100],
            ["avg_daily_usage_hours", 0, 24],
            ["daily_unlocks", 0, Infinity],
            ["study_hours", 0, 24],
            ["physical_activity_hours", 0, 24],
            ["sleep_hours_per_night", 0, 24]
        ];

        numericChecks.forEach(([key, min, max]) => {

            const input = document.getElementById(key);
            const value = payload[key];

            if (
                value === "" ||
                value === null ||
                !Number.isFinite(value)
            ) {
                errors.push([input, "This field is required."]);
            }

            else if (value < min || value > max) {

                const maxText = max === Infinity ? "0 or more" : max;

                errors.push([
                    input,
                    `Must be between ${min} and ${maxText}.`
                ]);
            }
        });

        const requiredFields = [
            "gender",
            "country",
            "academic_level",
            "most_used_platform",
            "purpose_of_use"
        ];

        requiredFields.forEach((key) => {

            const input = document.getElementById(key);

            if (
                !payload[key] ||
                String(payload[key]).trim() === ""
            ) {
                errors.push([input, "This field is required."]);
            }
        });

        if (!payload.stress_level) {
            errors.push([
                stressHiddenInput,
                "Please select a stress level."
            ]);
        }

        return errors;
    }

    // --------------------------------------------------
    // COLLECT FORM DATA
    // --------------------------------------------------

    function collectPayload() {

        const fd = new FormData(form);

        function getNumber(key, parser) {

            const value = fd.get(key);

            if (value === null || value.trim() === "") {
                return NaN;
            }

            return parser(value);
        }

        return {

            age: getNumber("age", (v) => parseInt(v, 10)),

            gender: fd.get("gender") || "",

            country: (fd.get("country") || "").trim(),

            academic_level: fd.get("academic_level") || "",

            most_used_platform: fd.get("most_used_platform") || "",

            purpose_of_use: fd.get("purpose_of_use") || "",

            avg_daily_usage_hours: getNumber(
                "avg_daily_usage_hours",
                parseFloat
            ),

            daily_unlocks: getNumber(
                "daily_unlocks",
                (v) => parseInt(v, 10)
            ),

            study_hours: getNumber("study_hours", parseFloat),

            physical_activity_hours: getNumber(
                "physical_activity_hours",
                parseFloat
            ),

            sleep_hours_per_night: getNumber(
                "sleep_hours_per_night",
                parseFloat
            ),

            stress_level: fd.get("stress_level") || ""
        };
    }

    // --------------------------------------------------
    // UI STATE MANAGEMENT
    // --------------------------------------------------

    function showState(name) {

        const states = {
            idle: stateIdle,
            loading: stateLoading,
            result: stateResult,
            error: stateError
        };

        // Hide all states first
        Object.values(states).forEach((element) => {
            element.hidden = true;
        });

        // Show only requested state
        if (states[name]) {
            states[name].hidden = false;
        }
    }

    // --------------------------------------------------
    // SUBMIT BUTTON
    // --------------------------------------------------

    function setSubmitting(isSubmitting) {

        submitBtn.disabled = isSubmitting;

        submitBtn.classList.toggle("loading", isSubmitting);
    }

    // --------------------------------------------------
    // SCORE INTERPRETATION
    // --------------------------------------------------

    function bandFor(score) {

        if (score < 4) {

            return {
                label: "Signal: strained",
                context:
                    "Your responses suggest elevated strain right now. Small shifts in sleep or screen time can go a long way."
            };
        }

        if (score < 7) {

            return {
                label: "Signal: balanced",
                context:
                    "Your rhythm looks fairly steady, with some room to recover and reset."
            };
        }

        return {
            label: "Signal: strong",
            context:
                "Your habits point to a well-supported, resilient baseline. Keep it up."
        };
    }

    // --------------------------------------------------
    // DISPLAY PREDICTION RESULT
    // --------------------------------------------------

    function renderResult(score) {

        const clamped = Math.max(0, Math.min(10, score));

        const { label, context } = bandFor(clamped);

        scoreNumberEl.textContent = clamped.toFixed(2);

        scoreBandEl.textContent = label;

        scoreContextEl.textContent = context;

        if (gaugeFill) {

            gaugeFill.style.transition = "none";

            gaugeFill.style.strokeDashoffset = String(GAUGE_ARC_LENGTH);

            requestAnimationFrame(() => {

                gaugeFill.style.transition = "";

                const offset = GAUGE_ARC_LENGTH * (1 - clamped / 10);

                gaugeFill.style.strokeDashoffset = String(offset);
            });
        }

        showState("result");
    }

    // --------------------------------------------------
    // DISPLAY ERRORS
    // --------------------------------------------------

    function renderError(label, copy) {

        errorCopyEl.textContent = `${label}: ${copy}`;

        showState("error");
    }

    // --------------------------------------------------
    // HANDLE FASTAPI VALIDATION ERRORS
    // --------------------------------------------------

    function applyServerValidationErrors(detail) {

        if (!Array.isArray(detail)) {
            return false;
        }

        let matched = false;

        detail.forEach((err) => {

            const field = Array.isArray(err.loc)
                ? err.loc[err.loc.length - 1]
                : null;

            const input = field
                ? document.getElementById(field)
                : null;

            if (input) {

                setFieldError(input, err.msg || "Invalid value.");

                matched = true;
            }
        });

        return matched;
    }

    // --------------------------------------------------
    // SUBMIT FORM AND CALL FASTAPI
    // --------------------------------------------------

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        clearAllErrors();

        const payload = collectPayload();

        // Client-side validation
        const clientErrors = validate(payload);

        if (clientErrors.length > 0) {

            clientErrors.forEach(([input, message]) => {

                if (input) {
                    setFieldError(input, message);
                }
            });

            clientErrors[0][0]?.focus?.();

            return;
        }

        setSubmitting(true);

        showState("loading");

        try {

            const response = await fetch(`${API_BASE}/predict`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(payload)
            });

            // FastAPI validation error
            if (response.status === 422) {

                const body = await response.json().catch(() => null);

                const matched = body
                    ? applyServerValidationErrors(body.detail)
                    : false;

                renderError(
                    "Check your inputs",
                    matched
                        ? "The API rejected a few fields. Details are marked on the form."
                        : "Please review your inputs and try again."
                );

                return;
            }

            // Other API errors
            if (!response.ok) {

                let detailMsg = `The API responded with status ${response.status}.`;

                const body = await response.json().catch(() => null);

                if (body && typeof body.detail === "string") {
                    detailMsg = body.detail;
                }

                renderError("Prediction failed", detailMsg);

                return;
            }

            // Successful API response
            const result = await response.json();

            if (
                typeof result.predicted_mental_health_score !== "number" ||
                !Number.isFinite(result.predicted_mental_health_score)
            ) {

                renderError(
                    "Unexpected response",
                    "The API response did not contain a valid prediction score."
                );

                return;
            }

            renderResult(result.predicted_mental_health_score);

        }

        catch (error) {

            console.error("Prediction API Error:", error);

            renderError(
                "Can't reach the server",
                `Unable to connect to ${API_BASE}. Please check whether the backend is running.`
            );
        }

        finally {

            setSubmitting(false);
        }
    });

    // --------------------------------------------------
    // CLEAR ERRORS WHILE EDITING
    // --------------------------------------------------

    form.querySelectorAll("input, select").forEach((element) => {

        element.addEventListener("input", () => {
            clearFieldError(element);
        });

        element.addEventListener("change", () => {
            clearFieldError(element);
        });
    });

    // --------------------------------------------------
    // RESET FORM
    // --------------------------------------------------

    function resetForm() {

        form.reset();

        clearAllErrors();

        if (segGroup) {

            segGroup.querySelectorAll(".seg-btn").forEach((button) => {
                button.classList.remove("active");
            });
        }

        if (stressHiddenInput) {
            stressHiddenInput.value = "";
        }

        if (gaugeFill) {
            gaugeFill.style.strokeDashoffset = String(GAUGE_ARC_LENGTH);
        }

        showState("idle");
    }

    // Result reset button
    if (resetBtn) {
        resetBtn.addEventListener("click", resetForm);
    }

    // Error retry button
    if (errorRetryBtn) {
        errorRetryBtn.addEventListener("click", resetForm);
    }

    // --------------------------------------------------
    // INITIAL STATE
    // --------------------------------------------------

    showState("idle");

})();
