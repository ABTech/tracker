# A manual correction to an event's payroll hours, shown under the payroll
# table and counted in the hours-per-"Billed As" totals.
class PayrollAdjustment < ApplicationRecord
  belongs_to :event

  validates_presence_of :note, :hours, :billed_as
  validates_numericality_of :hours, :other_than => 0
  validates_inclusion_of :billed_as, :in => TimecardEntry::Billed_As_Options
end
