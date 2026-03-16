import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  Upload,
  Button,
  Typography,
  Spin,
  message,
  Modal,
  Space,
  Image,
  Divider,
  Alert,
  List,
  Row,
  Col,
} from "antd";
import { UploadOutlined, CameraOutlined, DeleteOutlined } from "@ant-design/icons";
import axios from "axios";
import { FileOutlined } from "@ant-design/icons";

const { Dragger } = Upload;
const { Title, Paragraph } = Typography;

const OCRScanner = () => {
  const [files, setFiles] = useState([]);
  const [preview, setPreview] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const openCamera = () => setCameraOpen(true);

  useEffect(() => {
    if (!cameraOpen) return;

    let cancelled = false;

    const startCamera = async () => {
      setCameraLoading(true);
      setCameraError("");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (cancelled) return;

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (error) {
        setCameraError("Unable to access camera");
      } finally {
        setCameraLoading(false);
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [cameraOpen]);

  const closeCamera = () => {
    setCameraOpen(false);
    stopCamera();
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const width = video.videoWidth;
    const height = video.videoHeight;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob((blob) => {
      const capturedFile = new File([blob], "capture.jpg", {
        type: "image/jpeg",
      });

      setFiles([capturedFile]);
      setPreview(URL.createObjectURL(blob));
      closeCamera();
    });
  };

  const handleUpload = async () => {
    if (!files.length) {
      message.warning("Please select an image");
      return;
    }

    const formData = new FormData();
    formData.append("document", files[0]);

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/app/ocrScanner",
        formData
      );

      setText(response.data.text || "No text extracted");
      message.success("OCR completed");
    } catch (err) {
      message.error("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (selectedFile) => {
    setFiles([selectedFile]);
    setPreview(URL.createObjectURL(selectedFile));
    return false;
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
      <Card title={<span style={{ fontSize: 28, fontWeight: 700 }}>AI Document OCR Scanner</span>} style={{ width: 650 }}>
        {/* <Title level={3}></Title> */}

        <Space direction="vertical" style={{ width: "100%" }} size="middle">
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Dragger
                beforeUpload={handleFileSelect}
                maxCount={1}
                accept="image/*"
                showUploadList={false}
                style={{ width: "100%" }}
              >
                <Card
                  style={{
                    width: "100%",
                    textAlign: "center",
                    border: "1px dashed #d9d9d9",
                  }}
                  bodyStyle={{ padding: 30 }}
                >
                  Drag & Drop Image Here
                </Card>
              </Dragger>
            </Col>

            <Col xs={24}>
              <Button icon={<CameraOutlined />} onClick={openCamera} block>
                Scan with Camera
              </Button>
            </Col>
          </Row>

          <List
            bordered
            dataSource={files}
            locale={{ emptyText: "No file selected" }}
            renderItem={(file) => (
              <List.Item
                actions={[
                  <Button type="link" key="preview" onClick={() => setPreviewOpen(true)}>
                    Preview
                  </Button>,
                  <DeleteOutlined
                    key="delete"
                    onClick={() => {
                      Modal.confirm({
                        title: "Do you want to delete this file ?",
                        onOk: () => {
                          setFiles([]);
                          setPreview(null);
                        },
                        onCancel: () => null,
                      });
                    }}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={<FileOutlined />}
                  title={file.name}
                  description={file.type || "Unknown file type"}
                />
              </List.Item>
            )}
          />
          <Button
            type="primary"
            onClick={handleUpload}
            loading={loading}
            disabled={!files.length}
            block
          >
            Extract Text
          </Button>
        </Space>

        {loading && (
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Spin size="large" />
          </div>
        )}

        {text && (
          <>
            <Divider>Extracted Text</Divider>

            <Card size="small" style={{ background: "#fafafa" }}>
              <Paragraph style={{ whiteSpace: "pre-wrap" }}>
                {text}
              </Paragraph>
            </Card>
          </>
        )}
        <Modal
          open={previewOpen}
          title={files[0]?.name}
          footer={null}
          onCancel={() => setPreviewOpen(false)}
        >
          {preview && (
            <Image
              src={preview}
              alt="Preview"
              style={{ width: "100%", borderRadius: 8 }}
            />
          )}
        </Modal>
        <Modal
          title="Capture Document"
          open={cameraOpen}
          onCancel={closeCamera}
          footer={[
            <Button key="cancel" onClick={closeCamera}>
              Cancel
            </Button>,
            <Button key="capture" type="primary" onClick={capturePhoto}>
              Capture
            </Button>,
          ]}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{ width: "100%", borderRadius: 8 }}
          />

          <canvas ref={canvasRef} style={{ display: "none" }} />

          {cameraLoading && <Alert message="Starting camera..." type="info" />}
          {cameraError && <Alert message={cameraError} type="error" />}
        </Modal>
      </Card>
    </div>
  );
};

export default OCRScanner;
