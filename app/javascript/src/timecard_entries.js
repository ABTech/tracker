// Place all the behaviors and hooks related to the matching controller here.
// All this logic will automatically be available in application.js.

// Event payroll page: recalculate the hours-per-"Billed As" table from the
// rows on the page.
function formatHours(hours) {
  return String(parseFloat(hours.toFixed(2)));
}

function updateBilledAsTotals() {
  var totals = {};
  $("tr.payroll-entry").each(function () {
    var row = $(this);
    var select = row.find("select.billed-as-select");
    var category = select.length ? select.val() : String(row.data("billed-as") || "");
    var hours = parseFloat(row.data("hours")) || 0;
    totals[category] = (totals[category] || 0) + hours;
  });
  $("tr.payroll-adjustment").each(function () {
    var row = $(this);
    var hoursField = row.find("[name=hours]");
    var categoryField = row.find("[name=billed_as]");
    var category = categoryField.length ? categoryField.val() : String(row.data("billed-as") || "");
    var hours = parseFloat(hoursField.length ? hoursField.val() : row.data("hours")) || 0;
    totals[category] = (totals[category] || 0) + hours;
  });
  $("#billed-as-totals td[data-category]").each(function () {
    var cell = $(this);
    cell.text(formatHours(totals[String(cell.data("category") || "")] || 0));
  });
}

// Event payroll page: save "Billed As" as soon as it changes.
$(document).on("change", "select.billed-as-select", function () {
  updateBilledAsTotals();
  var select = $(this);
  var status = select.siblings(".billed-as-status");
  status.text("Saving...");
  $.ajax({
    url: select.data("url"),
    type: "PATCH",
    data: { billed_as: select.val() },
  })
    .done(function () {
      select.data("saved", select.val());
      status.text("Saved");
    })
    .fail(function () {
      select.val(select.data("saved"));
      updateBilledAsTotals();
      status.text("Not saved, please try again");
    });
});

// Event payroll page: fill in every event type dropdown with its default.
$(document).on("click", "#default-event-types", function () {
  $("select.event-type-select").each(function () {
    var select = $(this);
    var part = select.data("part");
    var name = String(select.data("name") || "");
    var type;
    if (part === "call" || part === "strike") {
      type = "Load in/out";
    } else if (/[Pp]re.?[Ss]how/.test(name)) {
      type = "Preshow";
    } else if (/[Ll]ate.?[Nn]ight/.test(name)) {
      type = "Late Night";
    } else {
      type = "Show";
    }
    select.val(type).trigger("change");
  });
});

// Event payroll page: fill in "Billed As" for every row from the person's
// positions and the event type chosen for that row's section.
var crewPriority = ["MR", "ME", "aMR", "aME", "sMR", "sME"];

var showCategories = {
  "FoH": ["aFoH", "FoH", "sFoH", "aMon", "Mon", "sMon"],
  "LD": ["aLD", "LD", "sLD", "Lprog"],
  "SM": ["aSM", "SM", "sSM", "bdSM"],
  "SpotOp": ["SpotOp"],
  "CamOp": ["aCamOp", "CamOp", "sCamOp"],
  "Media": ["aMedia", "Media", "sMedia"],
  "Backstage": ["aHole", "Hole", "sHole", "Runner"],
};

// 0 = main position, 1 = a-position, 2 = s-position.
function positionRank(role) {
  if (/^a[A-Z]/.test(role)) return 1;
  if (/^s[A-Z]/.test(role)) return 2;
  return 0;
}

function crewBilledAs(roles, otherwise) {
  for (var i = 0; i < crewPriority.length; i++) {
    if (roles.indexOf(crewPriority[i]) !== -1) {
      return crewPriority[i].replace(/^[as]/, "");
    }
  }
  return otherwise;
}

function showBilledAs(roles, dropdownOrder) {
  var best = null;
  roles.forEach(function (role) {
    $.each(showCategories, function (category, positions) {
      if (positions.indexOf(role) === -1) return;
      var candidate = { category: category, rank: positionRank(role), order: dropdownOrder.indexOf(category) };
      if (best === null || candidate.rank < best.rank ||
          (candidate.rank === best.rank && candidate.order < best.order)) {
        best = candidate;
      }
    });
  });
  return best ? best.category : "Setup/Teardown";
}

$(document).on("click", "#default-event-roles", function () {
  $("select.billed-as-select").each(function () {
    var select = $(this);
    var roles = select.data("roles") || [];
    var eventType = $("#" + select.data("event-type-select")).val();
    var dropdownOrder = select.find("option").map(function () { return this.value; }).get();
    var billedAs;

    if (eventType === "Load in/out") {
      billedAs = crewBilledAs(roles, "Setup/Teardown");
    } else if (eventType === "Preshow") {
      billedAs = crewBilledAs(roles, "Preshow");
    } else if (eventType === "Late Night") {
      billedAs = "Late Night";
    } else if (eventType === "Show") {
      billedAs = showBilledAs(roles, dropdownOrder);
    } else {
      return; // No event type chosen for this section: leave the row alone.
    }

    if (select.val() !== billedAs) {
      select.val(billedAs).trigger("change");
    }
  });
});

// Event payroll page: save an adjustment as soon as one of its fields changes.
$(document).on("change", "tr.payroll-adjustment .adjustment-field", function () {
  var row = $(this).closest("tr");
  var fields = row.find(".adjustment-field");
  var status = row.find(".adjustment-status");
  var data = {};
  fields.each(function () {
    data["payroll_adjustment[" + this.name + "]"] = $(this).val();
  });
  updateBilledAsTotals();
  status.text("Saving...");
  $.ajax({ url: row.data("url"), type: "PATCH", data: data })
    .done(function () {
      fields.each(function () {
        $(this).data("saved", $(this).val());
      });
      status.text("Saved");
    })
    .fail(function (xhr) {
      fields.each(function () {
        $(this).val($(this).data("saved"));
      });
      updateBilledAsTotals();
      var errors = xhr.responseJSON && xhr.responseJSON.errors;
      status.text("Not saved" + (errors ? ": " + errors.join(", ") : ", please try again"));
    });
});
