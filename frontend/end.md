            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Document:</span>
              <div className="flex items-center gap-6">
                {[true, false].map(v => (
                  <label key={String(v)} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="radio" name="document" checked={form.document === v} onChange={() => setF('document', v)} className="accent-blue-600 w-3.5 h-3.5" />
                    {v ? 'Yes' : 'No'}
                  </label>
                ))}
              </div>
            </div>
            {/* Sign Off */}
            <div className="flex items-center px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0">Sign Off:</span>
              <div className="flex items-center gap-6">
                {[true, false].map(v => (
                  <label key={String(v)} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="radio" name="signOff" checked={form.signOff === v} onChange={() => setF('signOff', v)} className="accent-blue-600 w-3.5 h-3.5" />
                    {v ? 'Yes' : 'No'}
                  </label>
                ))}
              </div>
            </div>
            {/* Details */}
            <div className="flex items-start px-6 py-3 hover:bg-slate-50/40">
              <span className="w-1/3 text-slate-400 font-medium text-[13px] shrink-0 pt-1">Details / Notes:</span>
              <textarea value={form.details} onChange={e => setF('details', e.target.value)} rows={4} placeholder="Additional details..." className={inp + ' resize-y'} />
            </div>
            {/* Comments */}
