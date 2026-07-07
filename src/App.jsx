import React, { useState } from 'react';
import './index.css';

const App = () => {
  const NGROK_URL = "https://kennel-everyday-speed.ngrok-free.dev";

  // State Management
  const [imagePreview, setImagePreview] = useState("https://images.unsplash.com/photo-1622557723985-7ccfc84ec291?q=80&w=600");
  const [resultLabel, setResultLabel] = useState("-");
  const [confidenceText, setConfidenceText] = useState("-");
  const [textColorClass, setTextColorClass] = useState("text-success");
  const [eduContent, setEduContent] = useState(null);
  const [logs, setLogs] = useState([
    {
      timestamp: "2026-06-19 22:58:10",
      code: "JAMBU_TEST_012",
      label: "MATENG / RIPE",
      badgeClass: "badge-ripe",
      confidence: "98.4%"
    }
  ]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // 1. Image Preview Base64
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target.result);
      };
      reader.readAsDataURL(file);

      // 2. Form Data Payload
      const formData = new FormData();
      formData.append('file', file);

      // Trigger UI Loading State
      setResultLabel("Processing...");
      setConfidenceText("...");
      setTextColorClass("text-secondary");
      setEduContent(null);

      // 3. API Request to Ngrok Engine
      fetch(`${NGROK_URL}/predict`, {
        method: 'POST',
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          let labelName = "";
          let badgeCls = "";
          let textCls = "";
          let eduHtml = null;

          // Sinkronisasi Indeks Hasil Model CNN (0=Busuk, 1=Mateng, 2=Mentah)
          if (data.label === 0) {
            labelName = "BUSUK / ROTTEN";
            badgeCls = "badge-rotten";
            textCls = "text-danger";
            eduHtml = (
              <div className="card border-danger bg-light-danger shadow-sm p-3 mt-3">
                <h6 className="fw-bold text-danger mb-2"><i className="fa-solid fa-triangle-exclamation me-2"></i> Health Warning: Unfit for Consumption!</h6>
                <p className="small text-muted mb-0">
                 The water apple has rotted. Consuming rotten fruit carries a high risk of bacterial contamination, digestive infections, diarrhea, or abdominal cramps caused by fungal toxins. It is strongly recommended to discard it immediately or use it as organic plant fertilizer.                </p>
              </div>
            );
          } else if (data.label === 1) {
            labelName = "MATENG / RIPE";
            badgeCls = "badge-ripe";
            textCls = "text-success";
            eduHtml = (
              <div className="card border-success bg-light-success shadow-sm p-3 mt-3">
                <h6 className="fw-bold text-success mb-2"><i className="fa-solid fa-circle-check me-2"></i> Perfect Condition: Highly Suitable for Consumption!</h6>
                <p className="small text-muted mb-2">
                  The fruit is at its optimal ripeness level, rich in fresh water hydration, and packed with Vitamin C for immune system support.
                </p>
                <div className="p-2 bg-light rounded border border-success-subtle">
                  <small className="fw-bold text-dark d-block"><i className="fa-solid fa-utensils text-success me-1"></i> Recommended Culinary Preparations:</small>
                  <small className="text-muted">• Consume fresh immediately after washing thoroughly. </small><br />
                  <small className="text-muted">• Very suitable as the main ingredient in Rujak Colek or Asinan Buah.</small><br />
                  <small className="text-muted">• Mixed into fresh fruit salad or made into preserves.</small>
                </div>
              </div>
            );
          } else if (data.label === 2) {
            labelName = "MENTAH / RAW";
            badgeCls = "badge-raw";
            textCls = "text-warning";
            eduHtml = (
              <div className="card border-warning bg-light-warning shadow-sm p-3 mt-3">
                <h6 className="fw-bold text-warning-emphasis mb-2"><i className="fa-solid fa-triangle-exclamation me-2"></i> Risiko Konsumsi & Tips Pemeraman</h6>
                <p className="small text-muted mb-2">
                  <strong>Risk:</strong> Raw water apples have a high tannin content, triggering an extreme bitter taste that may increase stomach acid or cause stomach pain in sensitive individuals.
                </p>
                <div className="p-2 bg-light rounded border border-warning-subtle">
                  <small className="fw-bold text-dark d-block"><i className="fa-solid fa-wand-magic-sparkles text-warning me-1"></i> Tips for Natural Ripening (Storage):</small>
                  <small className="text-muted">Water apples are non-climacteric fruits. However, the softening process and reduction of bitterness can be triggered by storing raw water apples in a paper bag together with ripe bananas or avocados for 1-2 days to collect natural ethylene gas.</small>
                </div>
              </div>
            );
          } else {
            labelName = "UNKNOWN";
            badgeCls = "bg-secondary text-white";
            textCls = "text-muted";
          }

          // Commit State data hasil prediksi
          setResultLabel(labelName);
          setConfidenceText(`${data.confidence.toFixed(1)}%`);
          setTextColorClass(textCls);
          setEduContent(eduHtml);

          // Append Real-time Log Data ke Tabel Riwayat
          const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
          const randomCode = "JAMBU_TR_" + Math.floor(100 + Math.random() * 900);
          
          setLogs(prevLogs => [
            {
              timestamp: now,
              code: randomCode,
              label: labelName,
              badgeClass: badgeCls,
              confidence: `${data.confidence.toFixed(1)}%`
            },
            ...prevLogs
          ]);

        } else {
          alert("Failed to perform prediction: " + data.error);
          setResultLabel("ERROR");
          setTextColorClass("text-danger fw-bold");
        }
      })
      .catch(error => {
        console.error("Error:", error);
        alert("Failed to connect to Ngrok backend server. Please ensure your Colab cell remains RUNNING!");
        setResultLabel("FAILED");
        setTextColorClass("text-danger fw-bold");
      });
    }
  };

  return (
    <>
      {/* Navbar Section */}
      <nav className="navbar navbar-expand-lg navbar-custom py-3">
        <div className="container">
          <a className="navbar-brand brand-logo" href="#">
            <i className="fa-solid fa-leaf me-2"></i>Jambu Sorting
          </a>
          <div className="collapse navbar-collapse justify-content-center">
            <ul className="navbar-nav gap-4">
              <li className="nav-item"><a className="nav-link text-success fw-semibold" href="#">Dashboard</a></li>
              <li className="nav-item"><a className="nav-link text-muted" href="#metrics-section">Model Metrics</a></li>
              <li className="nav-item"><a className="nav-link text-muted" href="#team-section">Our Team</a></li>
            </ul>
          </div>
          <span className="badge bg-light text-success border border-success px-3 py-2 rounded-pill fw-bold">Kelompok 5</span>
        </div>
      </nav>

      {/* Main Core View Area */}
      <div className="container my-5">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <h1 className="display-5 fw-bold mb-3" style={{ color: '#1a1a1a', textAlign: 'left' }}>
              Detection of Water Apple Ripeness Using CNN Engine
            </h1>
            <p className="lead text-muted mb-4" style={{ textAlign: 'left' }}>
              An automated post-harvest sorting system classifying Ripe, Raw, and Rotten states of Water Apple based on computer vision deep learning model.
            </p>
            <div className="d-flex gap-3 align-items-center mb-4">
              <input type="file" id="imageInput" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
              <button className="btn btn-green btn-lg" onClick={() => document.getElementById('imageInput').click()}>
                <i className="fa-solid fa-cloud-arrow-up me-2"></i>Upload and Predict Now
              </button>
            </div>

            {/* Render Edukasi Box secara Dinamis */}
            {eduContent}
          </div>

          <div className="col-lg-6 position-relative text-center">
            <div className="p-3 bg-white rounded-4 shadow-sm d-inline-block">
              <img id="imagePreview" src={imagePreview} className="img-fluid rounded-3" style={{ maxHeight: '320px', width: '100%', objectFit: 'cover' }} alt="Jambu Air Preview" />
            </div>
            
            {/* Float Metric Badges */}
            <div className="position-absolute mini-card text-start" style={{ top: '-20px', right: '10px', width: '180px' }}>
              <div className="d-flex align-items-center gap-2">
                <i className="fa-solid fa-chart-bar text-success fs-4"></i>
                <div>
                  <small className="text-muted d-block">Confidence</small>
                  <strong className="fs-5">{confidenceText}</strong>
                </div>
              </div>
            </div>
            <div className="position-absolute mini-card text-start" style={{ bottom: '-20px', left: '10px', width: '180px' }}>
              <div className="d-flex align-items-center gap-2">
                <i className="fa-solid fa-circle-check text-success fs-4"></i>
                <div>
                  <small className="text-muted d-block">Result Status</small>
                  <strong className={`fs-6 text-uppercase ${textColorClass} fw-bold`}>{resultLabel}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Architecture Section */}
      <div className="container my-5">
        <h4 className="text-center fw-bold mb-4">General Project Pipeline Architecture</h4>
        <div className="row g-4">
          <div className="col-md-7">
            <div className="card card-custom p-4 h-100">
              <h5 className="fw-bold mb-4" style={{ textAlign: 'left' }}>System Architecture</h5>
              <div className="d-flex justify-content-between align-items-center text-center">
                <div>
                  <div className="p-3 bg-light rounded-3 mb-2"><i className="fa-solid fa-database text-success fs-4"></i></div>
                  <small className="fw-bold d-block">Dataset</small>
                </div>
                <i className="fa-solid fa-arrow-right text-muted"></i>
                <div>
                  <div className="p-3 bg-light rounded-3 mb-2"><i className="fa-solid fa-brain text-success fs-4"></i></div>
                  <small className="fw-bold d-block">CNN Model</small>
                </div>
                <i className="fa-solid fa-arrow-right text-muted"></i>
                <div>
                  <div className="p-3 bg-light rounded-3 mb-2"><i className="fa-solid fa-server text-success fs-4"></i></div>
                  <small className="fw-bold d-block">Backend</small>
                </div>
                <i className="fa-solid fa-arrow-right text-muted"></i>
                <div>
                  <div className="p-3 bg-light rounded-3 mb-2"><i className="fa-solid fa-display text-success fs-4"></i></div>
                  <small className="fw-bold d-block">Frontend</small>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-5">
            <div className="card card-custom p-4 h-100">
              <h5 className="fw-bold mb-3" style={{ textAlign: 'left' }}>Flowchart Engine</h5>
              <ul className="list-group list-group-flush text-start">
                <li className="list-group-item bg-transparent py-2 border-0"><i className="fa-solid fa-caret-down text-success me-2"></i> Input Image</li>
                <li className="list-group-item bg-transparent py-2 border-0"><i className="fa-solid fa-caret-down text-success me-2"></i> Matrix Preprocessing (150x150)</li>
                <li className="list-group-item bg-transparent py-2 border-0"><i className="fa-solid fa-caret-down text-success me-2"></i> CNN Inference</li>
                <li className="list-group-item bg-transparent py-2 border-0"><i className="fa-solid fa-caret-down text-success me-2"></i> Output Result UI JSON</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Training Metrics Section */}
      <div className="container my-5" id="metrics-section">
        <h4 className="text-center fw-bold mb-4">Data Training & Performance Metrics</h4>
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card card-custom p-4 h-100">
              <h5 className="fw-bold mb-4" style={{ textAlign: 'left' }}>Classification Labels</h5>
              <div className="row text-center">
                <div className="col-4">
                  <div className="p-3 bg-light rounded-3 mb-2 border border-success">🍒</div>
                  <small className="fw-bold d-block">Red Jambu (Mateng)</small>
                </div>
                <div className="col-4">
                  <div className="p-3 bg-light rounded-3 mb-2">🍏</div>
                  <small className="fw-bold d-block">Green Jambu (Mentah)</small>
                </div>
                <div className="col-4">
                  <div className="p-3 bg-light rounded-3 mb-2">🤎</div>
                  <small className="fw-bold d-block">Brown Jambu (Busuk)</small>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card card-custom p-4 h-100 text-start">
              <h5 className="fw-bold mb-2">Database Overview</h5>
              <h2 className="fw-bold text-dark">1,482</h2>
              <small className="text-muted mb-3 d-block">Total Data Analyzed</small>
              <div className="progress" style={{ height: '12px' }}>
                <div className="progress-bar bg-success" role="progressbar" style={{ width: '45%' }}></div>
                <div className="progress-bar bg-warning" role="progressbar" style={{ width: '35%' }}></div>
                <div className="progress-bar bg-danger" role="progressbar" style={{ width: '20%' }}></div>
              </div>
              <div className="d-flex gap-3 mt-3 small text-muted">
                <span><i className="fa-solid fa-circle text-success me-1"></i> Ripe (45%)</span>
                <span><i className="fa-solid fa-circle text-warning me-1"></i> Raw (35%)</span>
                <span><i className="fa-solid fa-circle text-danger me-1"></i> Rotten (20%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History Log Table Area */}
      <div className="container my-5">
        <div className="card card-custom p-4">
          <h5 className="fw-bold mb-4" style={{ textAlign: 'left' }}>History Analytics Logs</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle text-start">
              <thead className="table-light">
                <tr>
                  <th>Timestamp</th>
                  <th>Reference Code</th>
                  <th>Prediction</th>
                  <th>Confidence Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={index}>
                    <td>{log.timestamp}</td>
                    <td>{log.code}</td>
                    <td><span className={`badge ${log.badgeClass}`}>{log.label}</span></td>
                    <td>{log.confidence}</td>
                    <td><span className="text-success"><i className="fa-solid fa-circle-check"></i></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Team Profile Section */}
      <div className="container my-5 py-3" id="team-section">
        <h4 className="text-center fw-bold mb-2">Our Development Team</h4>
        <p className="text-center text-muted small mb-5">Analysis of contribution to the development of the detection framework and system architecture</p>
        <div className="row justify-content-center g-4">
          <div className="col-md-5">
            <div className="card card-custom p-4 h-100 team-card">
              <div className="row align-items-center text-start">
                <div className="col-sm-5 text-center">
                  <div className="photo-space"><i className="fa-solid fa-user-astronaut"></i></div>
                </div>
                <div className="col-sm-7">
                  <h5 className="fw-bold mb-1 text-dark">Stefanny</h5>
                  <p className="text-success small fw-semibold mb-3">AI Developer & Frontend Engineer</p>
                  <p className="text-muted small mb-0" style={{ fontSize: '0.85rem' }}>Integrating the backend-to-frontend model system, and designing UI/UX framework visualizations.</p>
                </div>
              </div>
              <hr className="text-muted opacity-25 my-3" />
              <div className="row text-center align-items-center">
                <div className="col-4">
                  <div className="contribution-chart chart-sd">55%</div>
                </div>
                <div className="col-8 text-start">
                  <small className="fw-bold d-block text-dark" style={{ fontSize: '0.85rem' }}>Project Contribution Share</small>
                  <span className="badge bg-success me-1" style={{ fontSize: '0.7rem' }}>System Deployment</span>
                  <span className="badge bg-secondary" style={{ fontSize: '0.7rem' }}>API Pipeline</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-5">
            <div className="card card-custom p-4 h-100 team-card">
              <div className="row align-items-center text-start">
                <div className="col-sm-5 text-center">
                  <div className="photo-space"><i className="fa-solid fa-user-ninja"></i></div>
                </div>
                <div className="col-sm-7">
                  <h5 className="fw-bold mb-1 text-dark">Ivana Azra Bawafie</h5>
                  <p className="text-success small fw-semibold mb-3">Data Scientist & Model Specialist</p>
                  <p className="text-muted small mb-0" style={{ fontSize: '0.85rem' }}>Processing the image dataset, training a CNN artificial neural network architecture, and optimizing model accuracy.</p>
                </div>
              </div>
              <hr className="text-muted opacity-25 my-3" />
              <div className="row text-center align-items-center">
                <div className="col-4">
                  <div className="contribution-chart chart-ia">45%</div>
                </div>
                <div className="col-8 text-start">
                  <small className="fw-bold d-block text-dark" style={{ fontSize: '0.85rem' }}>Project Contribution Share</small>
                  <span className="badge bg-primary me-1" style={{ fontSize: '0.7rem' }}>Dataset Augmentation</span>
                  <span className="badge bg-info text-white" style={{ fontSize: '0.7rem' }}>CNN Training</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding Area */}
      <footer className="py-4 mt-5">
        <div className="container d-flex justify-content-between align-items-center">
          <span className="small"><i className="fa-solid fa-leaf me-2"></i>Jambu Sorting Framework - Kelompok 5</span>
          <div className="d-flex gap-4 small">
            <a href="#" className="text-decoration-none text-muted">Dashboard</a>
            <a href="#metrics-section" className="text-decoration-none text-muted">Metrics</a>
            <a href="#team-section" className="text-decoration-none text-muted">Team</a>
          </div>
          <div className="d-flex gap-3 fs-5">
            <a href="#" className="text-muted"><i className="fa-solid fa-envelope"></i></a>
            <a href="#" className="text-muted"><i className="fa-brands fa-github"></i></a>
            <a href="#" className="text-muted"><i className="fa-brands fa-linkedin"></i></a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default App;