class TimecardEntriesController < ApplicationController
  def index
    authorize! :index, TimecardEntry
    
    @pending = TimecardEntry.where(member_id: current_member.id, timecard_id: nil)
    @timecards = Timecard.where(submitted: false)
    @past = current_member.timecards.where(submitted: true)
  end

  def new
    @timecard_entry = TimecardEntry.new
    @timecard_entry.member = current_member
    authorize! :create, @timecard_entry
    
    @timecard_entry.eventdate_id = params[:eventdate_id]
    @eventdates_and_parts = Timecard.valid_eventdates_and_parts
    @timecards = Timecard.valid_timecards
  end

  def create
    @timecard_entry = TimecardEntry.new(timecard_entry_params)
    @timecard_entry.member = current_member
    @timecard_entry.payrate = current_member.payrate
    authorize! :create, @timecard_entry
    
    if @timecard_entry.save
      flash[:notice] = "Timecard entry saved"
      redirect_to :action => :index
    else
      flash[:notice] = "Error saving entry"
      @eventdates_and_parts = Timecard.valid_eventdates_and_parts
      @timecards = Timecard.valid_timecards
      render :action => :new
    end
  end

  def edit
    @timecard_entry = TimecardEntry.find(params[:id])
    authorize! :update, @timecard_entry
    
    if not @timecard_entry.timecard.nil? and @timecard_entry.timecard.submitted
      flash[:error] = "You cannot edit submitted timecards."
      redirect_to :action => :index and return
    end

    @eventdates_and_parts = Timecard.valid_eventdates_and_parts
    @timecards = Timecard.valid_timecards
  end

  def update
    @timecard_entry = TimecardEntry.find(params[:id])
    authorize! :update, TimecardEntry
    
    if not @timecard_entry.timecard.nil? and @timecard_entry.timecard.submitted
      flash[:error] = "You cannot edit submitted timecards."
      redirect_to :action => :index
    end
    
    if @timecard_entry.update(timecard_entry_params)
      flash[:notice] = 'Timecard entry successfully updated.'
      redirect_to :action => :index and return
    else
      @eventdates_and_parts = Timecard.valid_eventdates_and_parts
      @timecards = Timecard.valid_timecards
      render :action => :edit
    end
  end

  # Set from the event payroll page; saves only billed_as so that unrelated
  # timecard validations on older entries cannot block it.
  def billed_as
    @timecard_entry = TimecardEntry.find(params[:id])
    authorize! :update_billed_as, @timecard_entry

    billed_as = params[:billed_as].presence
    if billed_as.nil? or TimecardEntry::Billed_As_Options.include?(billed_as)
      @timecard_entry.update_columns(billed_as: billed_as, updated_at: Time.current)
      head :no_content
    else
      head :unprocessable_entity
    end
  end

  def destroy
    @timecard_entry = TimecardEntry.find(params[:id])
    authorize! :destroy, @timecard_entry
    
    @timecard_entry.destroy
    redirect_to :action => :index
  end
  
  private
    def timecard_entry_params
      params.require(:timecard_entry).permit(:hours, :eventdate_id_and_eventpart, :timecard_id)
    end
end
