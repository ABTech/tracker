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
