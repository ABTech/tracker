class AddBilledAsToTimecardEntries < ActiveRecord::Migration[6.1]
  def change
    add_column :timecard_entries, :billed_as, :string
  end
end
