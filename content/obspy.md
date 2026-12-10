# ObsPy

## Load and look

### Install ObsPy and read waveforms
verb: load
search: install, import, read, mseed, sac, segy, stream, trace, miniseed
```
# pip install obspy
from obspy import read, UTCDateTime

st = read({{"data/*.mseed"}})       # any format: MSEED, SAC, SEGY, GSE2… (wildcards allowed)
print(st)                         # one line per trace
tr = st[0]
```
`read()` with no argument loads an example stream to try things on.

### See a trace's metadata and data
verb: inspect
search: stats, header, npts, sampling_rate, delta, starttime, data, numpy, id
```
tr.stats                    # network, station, location, channel, starttime, sampling_rate, npts…
tr.id                       # "NET.STA.LOC.CHA"
tr.stats.sampling_rate
tr.data                     # NumPy array
tr.times()                  # seconds from start; "matplotlib" or "utcdatetime" for dates
```

### Work with times
verb: create
search: UTCDateTime, julday, timestamp, date, time, add seconds
```
t = UTCDateTime({{"2024-03-01T12:30:00"}})
t + {{3600}}                    # arithmetic in seconds
t2 - t                        # difference in seconds
t.julday, t.timestamp, t.datetime
```
Always UTC.

### Plot waveforms
verb: plot
search: plot, dayplot, section, relative, outfile
```
st.plot()
st.plot(type="relative", outfile={{"waves.png"}})
st.plot(type="dayplot", interval={{60}})      # one day of continuous data, 60 min per line
```
`type="section"` draws a record section (needs `tr.stats.distance` on every trace).

### Plot a spectrogram
verb: plot
search: spectrogram, frequency, time-frequency, log
```
tr.spectrogram(log=True, wlen={{2.0}})
```

### Build a Trace from a NumPy array
verb: create
search: Trace, Stream, numpy, header, synthetic
```
import numpy as np
from obspy import Trace, Stream
tr = Trace(data={{data}}.astype("float32"),
           header={"network": {{"XX"}}, "station": {{"STA"}}, "channel": {{"HHZ"}},
                   "sampling_rate": {{100.0}}, "starttime": UTCDateTime({{"2024-01-01"}})})
st = Stream([tr])
```

## Download data

### Download waveforms from an FDSN service
verb: load
search: Client, fdsn, get_waveforms, iris, earthscope, ingv, geofon, orfeus, download
```
from obspy.clients.fdsn import Client
client = Client({{"IRIS"}})              # or "INGV", "GFZ", "ETH", "ORFEUS", "USGS"…
t = UTCDateTime({{"2024-01-01T00:00:00"}})
st = client.get_waveforms({{"IU"}}, {{"ANMO"}}, {{"00"}}, {{"BH?"}}, t, t + {{3600}},
                          attach_response=True)
```
Network, station, location and channel accept wildcards `*` and `?`.

### Download station metadata
verb: load
search: get_stations, inventory, stationxml, level, response, channel
```
inv = client.get_stations(network={{"IU"}}, station={{"ANMO"}},
                          starttime=t, endtime=t + 3600, level="response")
inv.plot()                                 # map of the stations
```
`level`: `"network"`, `"station"`, `"channel"` or `"response"` (needed to remove the instrument response). The map needs `pip install cartopy`.

### Search an earthquake catalog
verb: find
search: get_events, catalog, earthquakes, magnitude, region, radius, quakeml
```
cat = client.get_events(starttime={{UTCDateTime("2024-01-01")}}, endtime={{UTCDateTime("2024-12-31")}},
                        minmagnitude={{6}})
cat = client.get_events(latitude={{42.0}}, longitude={{13.0}}, maxradius={{1.0}}, minmagnitude={{3}})
print(cat)
cat.plot()
```
`cat.plot()` draws a map: it needs `pip install cartopy`.

### Download many stations around an event
verb: load
search: MassDownloader, CircularDomain, RectangularDomain, Restrictions, bulk
```
from obspy.clients.fdsn.mass_downloader import CircularDomain, Restrictions, MassDownloader
domain = CircularDomain(latitude={{42.0}}, longitude={{13.0}}, minradius=0, maxradius={{5}})
restr = Restrictions(starttime={{t0}}, endtime={{t0}} + 600, channel_priorities=["HH[ZNE]", "BH[ZNE]"],
                     reject_channels_with_gaps=True, minimum_length=0.95)
MassDownloader().download(domain, restr, mseed_storage="waveforms", stationxml_storage="stations")
```
Queries all FDSN providers and saves MSEED and StationXML files.

## Process

### Detrend and taper before filtering
verb: clean
search: detrend, demean, linear, taper, hann
```
st.detrend("demean")
st.detrend("linear")
st.taper(max_percentage={{0.05}}, type="hann")
```
Processing works in place: keep the raw data with `raw = st.copy()`.

### Filter waveforms
verb: transform
search: filter, bandpass, highpass, lowpass, butterworth, zerophase, corners
```
st.filter("bandpass", freqmin={{1.0}}, freqmax={{10.0}}, corners=4, zerophase=True)
st.filter("highpass", freq={{0.5}})
st.filter("lowpass", freq={{5.0}})
```
`zerophase=True` avoids phase shifts (filters twice). Detrend and taper first.

### Remove the instrument response
verb: transform
search: remove_response, instrument, counts, velocity, displacement, acceleration, pre_filt, water_level
```
st.remove_response(inventory={{inv}}, output="VEL",               # "DISP", "VEL" or "ACC"
                   pre_filt=({{0.01}}, {{0.02}}, {{8}}, {{10}}), water_level=60)
```
Turns counts into m/s (or m, m/s²). `pre_filt` corner frequencies should be inside the band of the instrument and below Nyquist.

### Cut a time window
verb: select
search: trim, slice, window, cut, starttime, endtime
```
t0 = st[0].stats.starttime
st.trim(t0 + {{10}}, t0 + {{60}})            # in place
part = st.slice(t0, t0 + {{30}})             # new Stream, shares the data
```

### Select traces by station or channel
verb: filter
search: select, component, channel, station, network, wildcard
```
st.select(component="Z")
st.select(station={{"ANMO"}}, channel="BH?")
st.select(id={{"IU.ANMO.00.BHZ"}})
```

### Resample or decimate
verb: transform
search: resample, decimate, interpolate, sampling rate, downsample
```
st.resample({{20.0}})                      # Fourier resampling to a new rate
st.decimate({{5}})                         # integer factor, with anti-alias filter
st.interpolate(sampling_rate={{50.0}})
```

### Merge traces and fill gaps
verb: combine
search: merge, gaps, overlaps, fill_value, interpolate, get_gaps
```
st.get_gaps()                         # list of gaps and overlaps
st.merge(method=1, fill_value="interpolate")   # one trace per channel
st += read({{"next_hour.mseed"}})         # add traces to a stream
```
With `fill_value=None` gaps become a masked array: use `st.split()` before processing.

### Integrate, differentiate and rotate
verb: transform
search: integrate, differentiate, rotate, ZNE, RT, LQT, back azimuth
```
st.integrate()                         # velocity → displacement
st.differentiate()                     # velocity → acceleration
st.rotate("->ZNE", inventory={{inv}})      # Z12 → ZNE
st.rotate("NE->RT", back_azimuth={{baz}})  # radial and transverse
```

### Compute the envelope
verb: compute
search: envelope, hilbert, amplitude
```
from obspy.signal.filter import envelope
env = envelope({{tr}}.data)
```

## Detect and pick

### Detect events with STA/LTA
verb: find
search: classic_sta_lta, recursive_sta_lta, trigger_onset, plot_trigger, trigger, detection
```
from obspy.signal.trigger import classic_sta_lta, trigger_onset, plot_trigger
df = tr.stats.sampling_rate
cft = classic_sta_lta(tr.data, int({{1}} * df), int({{10}} * df))   # STA 1 s, LTA 10 s
onsets = trigger_onset(cft, {{3.5}}, {{1.0}})                       # [[on, off], …] in samples
plot_trigger(tr, cft, 3.5, 1.0)
times = [tr.stats.starttime + on / df for on, off in onsets]
```

### Detect events on several stations at once
verb: find
search: coincidence_trigger, network, recstalta, coincidence
```
from obspy.signal.trigger import coincidence_trigger
trig = coincidence_trigger("recstalta", {{3.5}}, {{1.0}}, {{st}}, thr_coincidence_sum={{3}},
                           sta={{0.5}}, lta={{10}})
[t["time"] for t in trig]
```
An event is kept when at least `thr_coincidence_sum` stations trigger together.

### Cross-correlate two traces
verb: compute
search: correlate, xcorr_max, correlate_template, lag, shift, similarity, template matching
```
from obspy.signal.cross_correlation import correlate, xcorr_max
cc = correlate({{tr1}}, {{tr2}}, shift={{200}})       # max shift in samples
lag, value = xcorr_max(cc)                     # lag in samples, cc in [-1, 1]
```

## Travel times and distances

### Compute theoretical travel times
verb: compute
search: TauPyModel, taup, get_travel_times, iasp91, ak135, phase, arrival
```
from obspy.taup import TauPyModel
model = TauPyModel(model="iasp91")              # or "ak135", "prem"
arr = model.get_travel_times(source_depth_in_km={{10}}, distance_in_degree={{40}},
                             phase_list=["P", "S"])
arr[0].time                                     # seconds after origin time
```

### Plot ray paths
verb: plot
search: get_ray_paths, plot_rays, rays, earth
```
paths = model.get_ray_paths(source_depth_in_km={{10}}, distance_in_degree={{60}},
                            phase_list=["P", "PcP", "PKiKP"])
paths.plot_rays()
```

### Compute distance and azimuth between two points
verb: compute
search: gps2dist_azimuth, locations2degrees, kilometers2degrees, epicentral distance, back azimuth
```
from obspy.geodetics import gps2dist_azimuth, locations2degrees, kilometers2degrees
dist_m, az, baz = gps2dist_azimuth({{lat1}}, {{lon1}}, {{lat2}}, {{lon2}})
deg = locations2degrees({{lat1}}, {{lon1}}, {{lat2}}, {{lon2}})
kilometers2degrees({{111.2}})
```

## Events and stations

### Read a catalog and get origin and magnitude
verb: inspect
search: read_events, quakeml, origin, magnitude, preferred_origin, event
```
from obspy import read_events
cat = read_events({{"events.xml"}})
ev = cat[0]
o = ev.preferred_origin() or ev.origins[0]
o.time, o.latitude, o.longitude, o.depth          # depth in metres
ev.preferred_magnitude().mag
```

### Filter a catalog
verb: filter
search: filter, magnitude, depth, catalog
```
cat.filter("magnitude >= {{4.0}}", "depth <= {{20000}}")
```

### Read an inventory and select channels
verb: select
search: read_inventory, stationxml, select, coordinates, get_coordinates, get_contents
```
from obspy import read_inventory
inv = read_inventory({{"stations.xml"}})
inv.select(network={{"IU"}}, channel="BH?")
inv.get_coordinates({{"IU.ANMO.00.BHZ"}}, {{t}})  # lat, lon, elevation, local depth at time t
inv.get_contents()["channels"]
```

### Plot the instrument response
verb: plot
search: plot_response, bode, response, min_freq
```
inv.plot_response(min_freq={{0.001}})
```

### Draw a focal mechanism
verb: plot
search: beachball, focal mechanism, moment tensor, strike dip rake
```
from obspy.imaging.beachball import beachball
beachball([{{strike}}, {{dip}}, {{rake}}])                    # or the 6 moment tensor components
```

### Compute a probabilistic power spectral density
verb: compute
search: PPSD, noise, psd, station quality, noise model
```
from obspy.signal import PPSD
ppsd = PPSD({{tr}}.stats, metadata={{inv}})
ppsd.add({{st}})                        # hours to days of continuous data
ppsd.plot()
```
Compares station noise with the Peterson low and high noise models.

## Save

### Write waveforms, stations and events
verb: save
search: write, mseed, sac, stationxml, quakeml, format
```
st.write({{"out.mseed"}}, format="MSEED")
for tr in st:
    tr.write(f"{tr.id}.SAC", format="SAC")     # SAC: one file per trace
inv.write({{"stations.xml"}}, format="STATIONXML")
cat.write({{"events.xml"}}, format="QUAKEML")
```
